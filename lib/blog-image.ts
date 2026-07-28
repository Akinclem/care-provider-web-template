export function normalizeCoverImagePath(src: string | null | undefined): string | null {
    if (!src) return null;

    const trimmed = src.trim();
    if (!trimmed) return null;

    const normalizedSlashes = trimmed.replace(/\\/g, "/");
    const withoutFileScheme = normalizedSlashes.replace(/^file:\/+/i, "");
    const normalizedLower = withoutFileScheme.toLowerCase();

    if (
        withoutFileScheme.startsWith("http://") ||
        withoutFileScheme.startsWith("https://") ||
        withoutFileScheme.startsWith("data:") ||
        withoutFileScheme.startsWith("blob:")
    ) {
        return withoutFileScheme;
    }

    // Convert absolute local file-system paths that include a /public/ segment
    // (e.g. C:/repo/public/images/blog/file.jpg) into a valid site path.
    const publicSegmentIndex = normalizedLower.indexOf("/public/");
    if (publicSegmentIndex >= 0) {
        return withoutFileScheme.slice(publicSegmentIndex + "/public".length);
    }

    if (withoutFileScheme.startsWith("/")) {
        return withoutFileScheme;
    }

    if (withoutFileScheme.startsWith("public/")) {
        return `/${withoutFileScheme.slice("public/".length)}`;
    }

    if (withoutFileScheme.startsWith("./")) {
        return `/${withoutFileScheme.slice(2)}`;
    }

    if (withoutFileScheme.startsWith("images/") || withoutFileScheme.startsWith("uploads/")) {
        return `/${withoutFileScheme}`;
    }

    return `/${withoutFileScheme}`;
}

export function toAbsoluteImageUrl(src: string | null | undefined, baseUrl: string): string {
    const normalized = normalizeCoverImagePath(src);
    if (!normalized) return `${baseUrl}/images/og-default.jpg`;

    if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
        return normalized;
    }

    return `${baseUrl}${normalized}`;
}
