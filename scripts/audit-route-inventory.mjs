import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const target = path.join(root, "docs", "recruitment", "API_ROUTE_PRINCIPAL_INVENTORY.md");
const securityTarget = path.join(root, "docs", "security", "API_ROUTE_INVENTORY.md");
const rows = [];
const add = (route, methods, principal, roles, notes = "") => methods.split(" ").forEach((method) => rows.push({ route, method, principal, roles, notes }));
const securitySource = fs.readFileSync(path.join(root, "lib", "security.ts"), "utf8");
const readRolePolicy = (name) => {
    const match = new RegExp(`export\\s+const\\s+${name}\\s*=\\s*(\\[[^\\]]+\\])`).exec(securitySource);
    return match ? [...match[1].matchAll(/["']([A-Z_]+)["']/g)].map((role) => role[1]) : [];
};
const rolePolicies = {
    RECRUITMENT_ROLES: readRolePolicy("RECRUITMENT_ROLES"),
    BLOG_ROLES: readRolePolicy("BLOG_ROLES"),
    ALL_PORTAL_ROLES: readRolePolicy("ALL_PORTAL_ROLES"),
};

add("/api/admin/applications/[id]/cv", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR", "Private CV download");
add("/api/admin/applications/[id]/download-all", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/applications/[id]/download-pdf", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/audit", "GET", "PORTAL", "SUPER_ADMIN");
add("/api/admin/blog/upload", "GET POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER");
add("/api/admin/blog/upload", "DELETE", "DENIED", "None", "Returns 405");
add("/api/admin/careers", "GET POST", "PORTAL", "SUPER_ADMIN");
add("/api/admin/careers/[id]", "PUT DELETE", "PORTAL", "SUPER_ADMIN", "DELETE archives by setting active=false");
add("/api/admin/interviews/book", "POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER");
add("/api/admin/interviews/slots", "GET POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER");
add("/api/admin/interviews/slots", "DELETE", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER");
add("/api/admin/test-graph", "GET", "PORTAL", "SUPER_ADMIN");
add("/api/admin/messages", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/messages/[id]", "PATCH", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/messages/[id]", "DELETE", "DENIED", "None", "Returns 405");
add("/api/admin/reference-stats", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/references/[id]/download-pdf", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/staff", "GET POST", "PORTAL", "SUPER_ADMIN");
add("/api/admin/staff/[id]", "PATCH", "PORTAL", "SUPER_ADMIN");
add("/api/admin/staff/[id]", "DELETE", "DENIED", "None", "Returns 405; deactivate instead");
add("/api/admin/stats", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/applications", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/applications", "POST", "PUBLIC", "None", "Same-origin multipart submission");
add("/api/applications/[id]", "GET PATCH", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/applications/[id]", "DELETE", "PORTAL", "SUPER_ADMIN");
add("/api/auth/check", "GET", "PUBLIC/OPTIONAL PORTAL", "Any active portal role");
add("/api/auth/csrf", "GET", "PUBLIC", "None", "CSRF bootstrap");
add("/api/auth/login", "POST", "PUBLIC", "None", "Same-origin credential exchange");
add("/api/auth/logout", "POST", "PORTAL", "Any active portal role", "CSRF required");
add("/api/candidate/interviews", "GET POST", "PUBLIC", "None");
add("/api/candidate/interviews/rsvp", "GET", "PUBLIC", "None");
add("/api/blog", "GET", "PUBLIC/PORTAL", "Published public; all requires blog roles", "Draft query reloads portal principal");
add("/api/blog", "POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER");
add("/api/blog/seed", "POST", "PORTAL", "SUPER_ADMIN");
add("/api/blog/[id]", "GET", "PUBLIC/PORTAL", "Published public; draft requires blog roles");
add("/api/blog/[id]", "PATCH", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER");
add("/api/blog/[id]", "DELETE", "DENIED", "None", "Returns 405; unpublish instead");
add("/api/chat", "POST", "PUBLIC", "None", "Same-origin public request");
add("/api/contact", "POST", "PUBLIC", "None", "Same-origin submission");
add("/api/free-assessment", "POST", "PUBLIC", "None", "Same-origin submission");
add("/api/cron/expire-references", "GET", "SYSTEM", "purpose=expire-references; aud=recruitment");
add("/api/cron/process-outbox", "GET", "SYSTEM", "purpose=process-outbox; aud=recruitment");
add("/api/cron/reference-reminders", "GET", "SYSTEM", "purpose=reference-reminders; aud=recruitment");
add("/api/cron/retention", "GET", "SYSTEM", "purpose=retention; aud=recruitment");
add("/api/debug/login-check", "GET", "DENIED", "None", "Always 405");
add("/api/privacy/dsar", "GET", "PORTAL", "SUPER_ADMIN");
add("/api/privacy/dsar", "DELETE", "PORTAL", "SUPER_ADMIN");
add("/api/references", "GET POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/references/[id]", "GET PATCH", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/references/[id]", "DELETE", "DENIED", "None", "Returns 405");
add("/api/references/remind", "POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/references/submit", "GET POST", "REFEREE", "purpose=reference_submit; one ReferenceRequest", "Never constructs AdminUser");
add("/api/reviews", "GET", "PUBLIC", "None", "Approved reviews only");
add("/api/reviews", "POST", "PUBLIC", "None", "Same-origin submission");
add("/api/reviews/[id]", "PATCH", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER");
add("/api/reviews/[id]", "DELETE", "DENIED", "None", "Returns 405");
add("/api/staff", "GET POST", "PORTAL", "SUPER_ADMIN");
add("/api/staff/[id]", "GET PATCH", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/staff/[id]", "DELETE", "PORTAL", "SUPER_ADMIN");
add("/api/staff/[id]/activate", "POST", "PORTAL", "SUPER_ADMIN");
add("/api/staff/[id]/documents", "GET POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/staff/[id]/documents/[docId]", "DELETE", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/staff/[id]/documents/[docId]/download", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/applications/[id]/offers/latest/download-pdf", "GET", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/admin/applications/[id]/offers", "POST", "PORTAL", "SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR");
add("/api/candidate/offer/[token]", "POST", "PUBLIC", "None");
add("/api/reference/[token]", "GET POST", "REFEREE", "purpose=reference_submit; one ReferenceRequest", "Never constructs AdminUser");

function routeFiles(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? routeFiles(full) : entry.name === "route.ts" ? [full] : [];
    });
}
const handlerSources = new Map();
const discovered = routeFiles(path.join(root, "app", "api")).flatMap((file) => {
    const source = fs.readFileSync(file, "utf8");
    const methods = [...source.matchAll(/export\s+(?:async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)|export\s+const\s+(GET|POST|PUT|PATCH|DELETE)/g)].map((match) => match[1] || match[2]);
    const route = "/" + path.relative(root, file).replaceAll("\\", "/").replace(/^app\//, "").replace(/\/route\.ts$/, "");
    handlerSources.set(route, source);
    return methods.map((method) => `${method} ${route}`);
});
const classified = rows.map((row) => `${row.method} ${row.route}`);
const duplicates = classified.filter((value, index) => classified.indexOf(value) !== index);
const missing = discovered.filter((value) => !classified.includes(value));
const stale = classified.filter((value) => !discovered.includes(value));
const methodBody = (source, method) => {
    const match = new RegExp(`export\\s+(?:async\\s+)?function\\s+${method}\\b|export\\s+const\\s+${method}\\b`).exec(source);
    if (!match) return "";
    const tail = source.slice(match.index + match[0].length);
    const next = /\nexport\s+(?:async\s+function|const)\s+(?:GET|POST|PUT|PATCH|DELETE)\b/.exec(tail);
    return next ? tail.slice(0, next.index) : tail;
};
const expectedPortalRoles = (row) => {
    if (row.roles === "Any active portal role") return rolePolicies.ALL_PORTAL_ROLES;
    if (row.roles.includes("blog roles")) return rolePolicies.BLOG_ROLES;
    return row.roles.split(",").map((role) => role.trim());
};
const portalGuard = (body) => {
    const match = /requirePortal\(\s*[\w$]+\s*,\s*(RECRUITMENT_ROLES|BLOG_ROLES|ALL_PORTAL_ROLES|\[[\s\S]*?\])\s*(?:,\s*(true|false))?\s*\)/.exec(body);
    if (!match) return null;
    const roles = match[1].startsWith("[")
        ? [...match[1].matchAll(/["']([A-Z_]+)["']/g)].map((role) => role[1])
        : rolePolicies[match[1]];
    return roles ? { roles, mutation: match[2] === "true" } : null;
};
const sameRoles = (left, right) => left.length === right.length && [...left].sort().every((role, index) => role === [...right].sort()[index]);
const enforcement = [];
for (const row of rows) {
    const body = methodBody(handlerSources.get(row.route) || "", row.method);
    const requiresPortal = row.principal === "PORTAL" || row.principal === "PUBLIC/PORTAL";
    const guard = requiresPortal ? portalGuard(body) : null;
    if (requiresPortal && !guard) enforcement.push(`${row.method} ${row.route}: missing parseable handler portal guard`);
    if (guard && !sameRoles(guard.roles, expectedPortalRoles(row))) enforcement.push(`${row.method} ${row.route}: handler portal roles do not match declared exact policy`);
    if (row.principal === "PORTAL" && ["POST", "PUT", "PATCH", "DELETE"].includes(row.method) && !guard?.mutation) enforcement.push(`${row.method} ${row.route}: missing handler CSRF/origin guard`);
    if (row.principal === "PUBLIC" && ["POST", "PUT", "PATCH", "DELETE"].includes(row.method) && !body.includes("hasStrictSameOrigin(")) enforcement.push(`${row.method} ${row.route}: missing strict same-origin guard`);
    if (row.principal === "DENIED" && !body.includes("status: 405")) enforcement.push(`${row.method} ${row.route}: denied route must return 405`);
    if (row.principal === "SYSTEM" && !body.includes("verifySystemJob(")) enforcement.push(`${row.method} ${row.route}: missing SYSTEM purpose guard`);
    if (row.principal === "REFEREE" && !body.includes("verifyReferenceToken(")) enforcement.push(`${row.method} ${row.route}: missing referee purpose guard`);
}
if (duplicates.length || missing.length || stale.length || enforcement.length) {
    console.error(JSON.stringify({ duplicates, missing, stale, enforcement }, null, 2));
    process.exit(1);
}
const sorted = rows.toSorted((a, b) => a.route.localeCompare(b.route) || a.method.localeCompare(b.method));
const document = `# API Route Principal Inventory\n\nGenerated policy inventory. Middleware is defence in depth; the handler-level guard shown here is authoritative. Cookie-authenticated mutations require strict same-origin and CSRF validation.\n\n| Route | Method | Principal | Exact roles / scope | Notes |\n| --- | --- | --- | --- | --- |\n${sorted.map((r) => `| \`${r.route}\` | ${r.method} | ${r.principal} | ${r.roles} | ${r.notes} |`).join("\n")}\n`;
if (process.argv.includes("--write")) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.mkdirSync(path.dirname(securityTarget), { recursive: true });
    fs.writeFileSync(target, document);
    fs.writeFileSync(securityTarget, document);
}
if ([target, securityTarget].some((file) => !fs.existsSync(file) || fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== document)) {
    console.error("Route inventory artifact is out of date. Run node scripts/audit-route-inventory.mjs --write and review it.");
    process.exit(1);
}
console.log(`Route inventory OK: ${discovered.length} methods classified exactly once.`);
