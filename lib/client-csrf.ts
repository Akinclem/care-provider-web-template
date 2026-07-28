"use client";

let csrfTokenPromise: Promise<string> | null = null;

export function getClientCsrfToken(): Promise<string> {
    if (!csrfTokenPromise) {
        csrfTokenPromise = fetch("/api/auth/csrf", { cache: "no-store", credentials: "same-origin" })
            .then(async (response) => {
                if (!response.ok) throw new Error("Unable to initialise request protection");
                const data = await response.json() as { csrfToken?: unknown };
                if (typeof data.csrfToken !== "string" || !data.csrfToken) throw new Error("Invalid CSRF response");
                return data.csrfToken;
            })
            .catch((error) => { csrfTokenPromise = null; throw error; });
    }
    return csrfTokenPromise;
}

export async function csrfFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
    const token = await getClientCsrfToken();
    const headers = new Headers(init.headers);
    headers.set("x-csrf-token", token);
    return fetch(input, { ...init, headers, credentials: "same-origin" });
}
