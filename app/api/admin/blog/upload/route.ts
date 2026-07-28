import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir, readdir, stat } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { BLOG_ROLES, requirePortal } from "@/lib/security";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
]);

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const IMAGE_FILE_REGEX = /\.(png|jpe?g|webp|gif|avif)$/i;

type ImageLibrarySource = {
    dir: string;
    urlBase: string;
    source: "uploads" | "images";
    canDelete: boolean;
};

type LibraryItem = {
    url: string;
    fileName: string;
    source: "uploads" | "images";
    modifiedAt: string;
    canDelete: boolean;
};

async function collectImagesRecursive(
    source: ImageLibrarySource,
    absoluteDir: string,
    relativePrefix = ""
): Promise<LibraryItem[]> {
    let entries: Awaited<ReturnType<typeof readdir>> = [];
    try {
        entries = await readdir(absoluteDir, { withFileTypes: true });
    } catch {
        return [];
    }

    const items: LibraryItem[] = [];

    for (const entry of entries) {
        const childRelative = relativePrefix
            ? `${relativePrefix}/${entry.name}`
            : entry.name;
        const childAbsolute = path.join(absoluteDir, entry.name);

        if (entry.isDirectory()) {
            const nested = await collectImagesRecursive(source, childAbsolute, childRelative);
            items.push(...nested);
            continue;
        }

        if (!entry.isFile() || !IMAGE_FILE_REGEX.test(entry.name)) {
            continue;
        }

        const fileStat = await stat(childAbsolute);
        items.push({
            url: `${source.urlBase}/${childRelative.replace(/\\/g, "/")}`,
            fileName: childRelative.replace(/\\/g, "/"),
            source: source.source,
            modifiedAt: fileStat.mtime.toISOString(),
            canDelete: source.canDelete,
        });
    }

    return items;
}

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, BLOG_ROLES);
    if (auth.response) return auth.response;

    try {
        const imageSources = [
            { dir: path.join(process.cwd(), "public", "uploads", "blog"), urlBase: "/uploads/blog", source: "uploads" as const, canDelete: true },
            { dir: path.join(process.cwd(), "public", "images", "blog"), urlBase: "/images/blog", source: "images" as const, canDelete: true },
            { dir: path.join(process.cwd(), "public", "blog"), urlBase: "/blog", source: "images" as const, canDelete: true },
        ];

        const items: LibraryItem[] = [];

        for (const source of imageSources) {
            const sourceItems = await collectImagesRecursive(source, source.dir);
            items.push(...sourceItems);
        }

        items.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));

        return NextResponse.json(items.slice(0, 100), {
            headers: {
                "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
                Pragma: "no-cache",
                Expires: "0",
            },
        });
    } catch (error) {
        console.error("[admin.blog.upload] Failed to list images:", error);
        return NextResponse.json({ error: "Failed to list images." }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    void req;
    return NextResponse.json({ error: "Blog image deletion is disabled; retain referenced media for auditability." }, { status: 405, headers: { Allow: "GET, POST" } });
}

export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, BLOG_ROLES, true);
    if (auth.response) return auth.response;
    const user = auth.user;

    try {
        const formData = await req.formData();
        const image = formData.get("image");

        if (!(image instanceof File)) {
            return NextResponse.json({ error: "Image file is required." }, { status: 400 });
        }

        if (image.size <= 0) {
            return NextResponse.json({ error: "Image file is empty." }, { status: 400 });
        }

        if (image.size > MAX_IMAGE_SIZE) {
            return NextResponse.json({ error: "Image must be under 5MB." }, { status: 400 });
        }

        if (!ALLOWED_MIME_TYPES.has(image.type)) {
            return NextResponse.json(
                { error: "Unsupported image type. Use JPG, PNG, WEBP, GIF, or AVIF." },
                { status: 400 }
            );
        }

        const ext = path.extname(image.name).toLowerCase() || ".jpg";
        const safeBaseName = path
            .basename(image.name, ext)
            .replace(/[^a-zA-Z0-9-_]/g, "_")
            .slice(0, 60) || "blog-image";

        const storedName = `${safeBaseName}_${Date.now()}_${crypto
            .randomBytes(4)
            .toString("hex")}${ext}`;

        const uploadDir = path.join(process.cwd(), "public", "uploads", "blog");
        await mkdir(uploadDir, { recursive: true });

        const buffer = Buffer.from(await image.arrayBuffer());
        await writeFile(path.join(uploadDir, storedName), buffer);

        const imageUrl = `/uploads/blog/${storedName}`;

        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        await prisma.auditLog.create({
            data: {
                userId: user.id,
                userName: user.name,
                userRole: user.role,
                action: "blog.image_upload",
                entityType: "BlogPost",
                details: JSON.stringify({ imageUrl }),
                ipAddress: ip,
            },
        });

        return NextResponse.json({ url: imageUrl }, { status: 201 });
    } catch (error) {
        console.error("[admin.blog.upload] Failed to upload image:", error);
        return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
    }
}
