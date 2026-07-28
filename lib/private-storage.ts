import crypto from "crypto";
import path from "path";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";

export const MAX_CV_BYTES = 10 * 1024 * 1024; // 10MB limit
const FILE_PREFIX = "private:cvs/";
const BLOB_PREFIX = "netlify:cvs/";
const BLOB_STORE = "recruitment-private-cvs";

export class PrivateStorageError extends Error {
    constructor(public readonly code: "CV_SIZE" | "CV_TYPE" | "CV_PATH" | "CV_STORAGE_UNAVAILABLE") {
        super(code);
        this.name = "PrivateStorageError";
    }
}

type StoredObject = { data: Buffer; extension: ".pdf" | ".docx"; contentType: string };
export type StorageAdapter = {
    kind: "filesystem" | "netlify" | "test";
    put(key: string, data: Buffer, metadata: Record<string, string>): Promise<void>;
    get(key: string): Promise<Buffer | null>;
    delete(key: string): Promise<void>;
};

let testAdapter: StorageAdapter | null = null;
export function setPrivateStorageAdapterForTests(adapter: StorageAdapter | null): void { testAdapter = adapter; }

function explicitStorageRoot(): string | null {
    const configured = process.env.PRIVATE_UPLOAD_ROOT?.trim();
    if (configured) return path.resolve(configured);
    if (process.env.NODE_ENV !== "production") return path.resolve(process.cwd(), ".private", "uploads");
    if (process.env.NETLIFY === "true" || process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME) {
        return path.resolve(process.env.TMPDIR || process.env.TEMP || "/tmp", "private_uploads");
    }
    return null;
}

function within(root: string, candidate: string): boolean {
    const relative = path.relative(root, candidate);
    return !!relative && !relative.startsWith("..") && !path.isAbsolute(relative);
}

function filesystemAdapter(root: string): StorageAdapter {
    const cvRoot = path.resolve(root, "cvs");
    const resolveKey = (key: string): string => {
        if (!/^[a-f0-9-]+\.(pdf|docx)$/i.test(key)) throw new PrivateStorageError("CV_PATH");
        const target = path.resolve(cvRoot, key);
        if (!within(cvRoot, target)) throw new PrivateStorageError("CV_PATH");
        return target;
    };
    return {
        kind: "filesystem",
        async put(key, data) {
            await mkdir(cvRoot, { recursive: true });
            await writeFile(resolveKey(key), data, { flag: "wx", mode: 0o600 });
        },
        async get(key) { try { return await readFile(resolveKey(key)); } catch { return null; } },
        async delete(key) { try { await unlink(resolveKey(key)); } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; } },
    };
}

async function netlifyAdapter(): Promise<StorageAdapter> {
    const { getStore } = await import("@netlify/blobs");
    const store = getStore(BLOB_STORE);
    return {
        kind: "netlify",
        async put(key, data, metadata) {
            const value = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
            await store.set(`cvs/${key}`, value, { metadata, onlyIfNew: true });
        },
        async get(key) {
            const value = await store.get(`cvs/${key}`, { type: "arrayBuffer", consistency: "strong" });
            return value ? Buffer.from(value) : null;
        },
        async delete(key) { await store.delete(`cvs/${key}`); },
    };
}

async function writeAdapter(): Promise<StorageAdapter> {
    if (testAdapter) return testAdapter;
    if (process.env.NETLIFY === "true") {
        try {
            return await netlifyAdapter();
        } catch {}
    }
    const root = explicitStorageRoot();
    if (root) return filesystemAdapter(root);
    throw new PrivateStorageError("CV_STORAGE_UNAVAILABLE");
}

export function inspectCv(buffer: Buffer): { extension: ".pdf" | ".docx"; contentType: string } | null {
    if (!buffer.length || buffer.length > MAX_CV_BYTES) return null;
    if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
        const tail = buffer.subarray(Math.max(0, buffer.length - 2048)).toString("latin1");
        return tail.includes("%%EOF") ? { extension: ".pdf", contentType: "application/pdf" } : null;
    }
    if (buffer[0] === 0x50 && buffer[1] === 0x4b && [0x03, 0x05, 0x07].includes(buffer[2]) && [0x04, 0x06, 0x08].includes(buffer[3])) {
        const text = buffer.toString("latin1");
        if (!text.includes("[Content_Types].xml") || !text.includes("word/document.xml") || /vbaProject\.bin/i.test(text)) return null;
        return { extension: ".docx", contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
    }
    return null;
}

export function safeDownloadName(displayName: string | null | undefined, extension: string): string {
    const base = path.basename(displayName || "Document", path.extname(displayName || "")).replace(/[\x00-\x1f\x7f"\\/]/g, "_").trim().slice(0, 100) || "Document";
    return `${base}${extension}`;
}

export async function storePrivateCv(file: File): Promise<{ locator: string; displayName: string; contentType: string }> {
    if (file.size <= 0 || file.size > MAX_CV_BYTES) throw new PrivateStorageError("CV_SIZE");
    const buffer = Buffer.from(await file.arrayBuffer());
    const inspected = inspectCv(buffer);
    if (!inspected) throw new PrivateStorageError("CV_TYPE");
    const objectName = `${crypto.randomUUID()}${inspected.extension}`;
    const adapter = await writeAdapter();
    try {
        await adapter.put(objectName, buffer, {
            contentType: inspected.contentType,
            checksumSha256: crypto.createHash("sha256").update(buffer).digest("hex"),
            uploadedAt: new Date().toISOString(),
        });
    } catch (error) {
        if (error instanceof PrivateStorageError) throw error;
        throw new PrivateStorageError("CV_STORAGE_UNAVAILABLE");
    }
    return {
        locator: `${adapter.kind === "netlify" ? BLOB_PREFIX : FILE_PREFIX}${objectName}`,
        displayName: safeDownloadName(file.name, inspected.extension),
        contentType: inspected.contentType,
    };
}

async function readLegacyCv(locator: string): Promise<Buffer | null> {
    if (!/^[/\\]uploads[/\\]cvs[/\\]/i.test(locator)) return null;
    const legacyRoot = path.resolve(process.cwd(), "public", "uploads", "cvs");
    const candidate = path.resolve(legacyRoot, locator.replace(/^[/\\]uploads[/\\]cvs[/\\]/i, ""));
    if (!within(legacyRoot, candidate)) return null;
    try { return await readFile(candidate); } catch { return null; }
}

async function readObject(locator: string): Promise<Buffer | null> {
    const fileKey = locator.startsWith(FILE_PREFIX) ? locator.slice(FILE_PREFIX.length) : null;
    const blobKey = locator.startsWith(BLOB_PREFIX) ? locator.slice(BLOB_PREFIX.length) : null;
    if (blobKey) {
        try {
            const adapter = await netlifyAdapter();
            const res = await adapter.get(blobKey);
            if (res) return res;
        } catch {}
    }
    if (fileKey && testAdapter) return testAdapter.get(fileKey);
    if (fileKey) {
        const root = explicitStorageRoot();
        if (root) return filesystemAdapter(root).get(fileKey);
    }
    return readLegacyCv(locator);
}

export async function readPrivateCv(locator: string): Promise<StoredObject | null> {
    try {
        const data = await readObject(locator);
        if (!data) return null;
        const inspected = inspectCv(data);
        return inspected ? { data, ...inspected } : null;
    } catch { return null; }
}

export async function deletePrivateCv(locator: string): Promise<void> {
    if (locator.startsWith(BLOB_PREFIX)) {
        try {
            const adapter = await netlifyAdapter();
            return await adapter.delete(locator.slice(BLOB_PREFIX.length));
        } catch {}
    }
    if (locator.startsWith(FILE_PREFIX)) {
        if (testAdapter) return testAdapter.delete(locator.slice(FILE_PREFIX.length));
        const root = explicitStorageRoot();
        if (!root) throw new PrivateStorageError("CV_STORAGE_UNAVAILABLE");
        return filesystemAdapter(root).delete(locator.slice(FILE_PREFIX.length));
    }
}
