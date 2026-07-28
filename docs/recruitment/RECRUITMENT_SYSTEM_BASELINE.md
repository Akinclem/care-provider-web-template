# Recruitment System Baseline

This is the normative baseline for recruitment changes. “As-is” describes repository evidence, “Target contract” is required behaviour, and “Known gaps” are not accepted as implicit policy.

## As-is

Repository sources reviewed:

- Data models: `prisma/schema.prisma` (`JobApplication`, `ReferenceRequest`, `Staff`, `StaffDocument`, `AdminUser`, `AuditLog`, `JobListing`).
- Session and routing: `lib/auth.ts`, `middleware.ts`, `app/api/auth/login/route.ts`, `app/api/auth/logout/route.ts`, `lib/rate-limit.ts`.
- ATS: `lib/ats.ts`, `app/api/applications/route.ts`.
- Applications and employee records: `app/api/applications/route.ts`, `app/api/applications/[id]/route.ts`, `app/api/staff/route.ts`, `app/api/staff/[id]/route.ts`.
- Portal accounts: `app/api/admin/staff/route.ts`, `app/api/admin/staff/[id]/route.ts`.
- Admin aggregates/audit: `app/api/admin/reference-stats/route.ts`, `app/api/admin/stats/route.ts`, `app/api/admin/audit/route.ts`.
- References and tokens: `lib/references.ts`, `app/api/references/route.ts`, `app/api/references/[id]/route.ts`, `app/api/references/remind/route.ts`, `app/api/references/submit/route.ts`, `app/api/cron/reference-reminders/route.ts`, `app/api/cron/expire-references/route.ts`.
- Exports: `app/api/admin/applications/[id]/download-pdf/route.ts`, `app/api/admin/applications/[id]/download-all/route.ts`.

Current facts:

- `JobApplication.status` is an unconstrained string documented as `new`, `reviewed`, `shortlisted`, `interview_booked`, `offered`, or `rejected`.
- Application submission stores ATS output; `app/api/applications/route.ts` currently maps ATS `fail` directly to `rejected`.
- `ReferenceRequest` is an unconstrained string lifecycle with a full HMAC token stored in `token`; public submit looks it up by that bearer token.
- `Staff.status` is an unconstrained string documented as `onboarding`, `active`, `suspended`, `terminated`, or `resigned`.
- `AdminUser` is a portal account. `Staff` is an employee record. They are distinct domains.
- `lib/auth.ts` verifies a stateless eight-hour cookie but does not reload the current active `AdminUser`. `middleware.ts` decodes the payload without signature verification for routing.
- `lib/rate-limit.ts` is process-local. `middleware.ts` exempts broad application/reference paths from CSRF checks.
- CVs are written below `public/uploads/cvs` using the client MIME type and extension. The ZIP endpoint reads them from public storage.
- `ReferenceRequest.applicationId` and `Staff.applicationId` are scalar comments, not Prisma relations. `StaffDocument.staffId` and `AuditLog.userId` are real foreign keys. No `InterviewBooking` or `Offer` model or route exists.
- Deleting an `AdminUser` first deletes that user's `AuditLog` rows in `app/api/admin/staff/[id]/route.ts`, conflicting with immutable audit history.

## Target contract

There are exactly three authenticated principal types and none may be substituted for another:

1. **Portal principal:** the guard verifies session signature/expiry/version, reloads `AdminUser` by ID, requires `active = true`, and authorises with the current database role. Deactivation, role/password change, and logout revoke applicable sessions. Fallback/non-database identities are denied outside a controlled recovery procedure.
2. **Candidate/Referee principal:** the purpose-token guard verifies HMAC/digest, purpose, subject/scope, expiry, revocation, consumption and version without requiring or constructing an `AdminUser`. It returns only a purpose-scoped principal. Phase 1 production-wires the existing referee principal; the candidate scheduling principal is a Phase 3 target and must not be treated as already implemented.
3. **SYSTEM principal:** the cron/job guard verifies a rotated bearer/job identity (or mTLS/workload identity), audience, purpose and expiry. It is not an admin session and receives only named job permissions.

Mutations require same-site cookies plus CSRF token and strict `Origin`/`Host` allowlisting where cookie-authenticated; public bearer exchange/submission requires strict origin, content type, body limits, and purpose controls. Login, submissions, token exchange, reminders, downloads, and cron use a distributed rate limiter keyed by trusted proxy-derived IP plus account/token subject where applicable.

Middleware is defence in depth, never the authorisation authority. Secrets/tokens must not appear in URLs, analytics, referrers, logs, error bodies, audit details, or filenames. Responses use `Cache-Control: no-store` for restricted data.

## Known gaps

The following repository behaviour must be migrated: autonomous ATS rejection (`app/api/applications/route.ts`); arbitrary status patches and destructive application deletion (`app/api/applications/[id]/route.ts`); missing employee API role checks (`app/api/staff/**`); full bearer-token storage (`prisma/schema.prisma`, `app/api/references/**`); public CV storage (`app/api/applications/route.ts`); stateless role trust and broad CSRF exemptions (`lib/auth.ts`, `middleware.ts`); process-local limiting (`lib/rate-limit.ts`); missing Prisma relations and interview/offer domains (`prisma/schema.prisma`); count-based staff numbers and non-atomic conversion (`app/api/staff/route.ts`); and audit deletion on account deletion (`app/api/admin/staff/[id]/route.ts`).

## Canonical lifecycle

Every transition is performed by a compare-and-set transaction and emits an audit event. “Recruitment roles” means `SUPER_ADMIN`, `SERVICE_MANAGER`, `DEPUTY_MANAGER`, or `CARE_COORDINATOR`; `SYSTEM` means an authenticated job identity. Every transition stores `actorType`, `actorId`, UTC `occurredAt`, non-empty `reasonCode`, optional redacted `reasonText`, `source` (`portal`, `candidate_token`, `referee_token`, `cron`, `migration`, or `api`), request/correlation ID, and `from`/`to`. Human decisions also store the decision-maker and decision time. ATS is a recommendation, not a final rejection.

### Application transitions

The target `ApplicationStatus` enum is `SUBMITTED`, `SCREENING`, `REVIEWED`, `SHORTLISTED`, `INTERVIEW_INVITED`, `INTERVIEW_BOOKED`, `OFFERED`, `REJECTED`, `WITHDRAWN`. Legacy `new` maps to `SUBMITTED`; target writes use only enum values.

| From | To | Allowed actor | Conditions and terminal behaviour |
| --- | --- | --- | --- |
| `SUBMITTED` | `SCREENING` | Recruitment roles or `SYSTEM` ATS job | Screening run/version metadata required; ATS cannot reject |
| `SCREENING` | `REVIEWED` | Recruitment roles | Human review recorded; ATS alone is insufficient |
| `REVIEWED` | `SHORTLISTED` or `REJECTED` | Recruitment roles | Rejection requires human reason and ATS-independent confirmation |
| `SHORTLISTED` | `INTERVIEW_INVITED` or `REJECTED` | Recruitment roles | Invitation/decision metadata required |
| `INTERVIEW_INVITED` | `INTERVIEW_BOOKED` or `REJECTED` | Recruitment roles | Confirmed booking ID required for booked |
| `INTERVIEW_BOOKED` | `OFFERED` or `REJECTED` | Recruitment roles | Interview outcome and decision metadata required |
| `OFFERED` | converted to Staff | `SUPER_ADMIN` | Accepted Offer required; application remains `OFFERED` and becomes conversion-terminal |
| `OFFERED` | `REJECTED` | Candidate offer-purpose token, recruitment roles, or `SYSTEM` offer-expiry job | Only through the linked Offer transaction, using `OFFER_DECLINED`, `OFFER_WITHDRAWN`, or `OFFER_EXPIRED` |
| `SUBMITTED`, `SCREENING`, `REVIEWED`, `SHORTLISTED`, `INTERVIEW_INVITED`, or `INTERVIEW_BOOKED` | `WITHDRAWN` | Candidate purpose token, or recruitment role recording candidate request | Candidate/request ID, request time and source required |
| `REJECTED` | `REVIEWED` | `SUPER_ADMIN` only | Correction command requires `correctionReason`, `sourceDecisionId`, and `idempotencyKey` |
| `WITHDRAWN` | — | — | Terminal; no reopen transition |

Duplicate transitions are idempotent. `OFFERED` cannot be converted twice. The sole terminal correction is `REJECTED → REVIEWED` by `SUPER_ADMIN`; it appends a correction and new decision event with `correctionReason`, `sourceDecisionId`, `idempotencyKey`, actor/time and audit metadata. The original `finalDecisionAt` is immutable. If the application later reaches a terminal state, retention uses the latest terminal decision event's `decisionAt`; history is never overwritten.

### ReferenceRequest transitions

| From | To | Allowed actor | Conditions and terminal behaviour |
| --- | --- | --- | --- |
| `pending` | `sent` | Recruitment roles | New referee token issued; delivery attempt/time recorded |
| `pending` or `sent` | `opened` | Referee token | First valid form read; later reads do not rewrite `openedAt` |
| `opened` or `sent` | `completed` | Referee token | Atomic single-use submission; signature/confirmation time required |
| `pending`, `sent`, or `opened` | `expired` | `SYSTEM` | `expiresAt <= now`; terminal |
| `pending`, `sent`, or `opened` | new request | Recruitment roles | Revokes old token and creates a new row/token; no state rewind |
| `completed` or `expired` | — | — | Terminal; correction/reissue is a linked new request |

Reminder is an event, not a state. It records actor, time, reason/source, delivery result, count, and next eligibility.

### InterviewBooking target transitions

`InterviewBooking` is a target domain, currently absent from `prisma/schema.prisma` and `app/api`.

| From | To | Allowed actor | Conditions and terminal behaviour |
| --- | --- | --- | --- |
| none | `draft` | Recruitment roles | Application is shortlisted; organiser and candidate timezone recorded |
| `draft` | `invited` | Recruitment roles | Slot set and candidate scheduling token issued |
| `invited` | `scheduled` | Candidate token or recruitment roles | Selected slot atomically reserved; start/end/timezone/version recorded |
| `scheduled` | `scheduled` | Candidate token or recruitment roles | Reschedule records old/new slot and reason; token policy re-evaluated |
| `scheduled` | `completed` or `no_show` | Recruitment roles | Outcome actor/time/reason required; terminal |
| `draft`, `invited`, or `scheduled` | `cancelled` | Candidate token or recruitment roles | Cancellation reason and initiator required; terminal |

Terminal records are immutable except annotated correction events. Booking changes update the application to `INTERVIEW_BOOKED` only after a confirmed schedule.

### Offer target transitions

`Offer` is a target domain, currently absent from `prisma/schema.prisma` and `app/api`.

| From | To | Allowed actor | Conditions and terminal behaviour |
| --- | --- | --- | --- |
| none | `draft` | Recruitment roles | Interview decision, terms version, approver, and expiry required |
| `draft` | `issued` | Recruitment roles | Approved immutable terms snapshot and secure delivery event required |
| `issued` | `accepted` or `declined` | Candidate offer-purpose token | Atomic single response; actor/time/source and terms version required; terminal |
| `issued` | `withdrawn` | Recruitment roles | Reason and notification required; terminal |
| `issued` | `expired` | `SYSTEM` | `expiresAt <= now`; terminal |
| `accepted` | Staff `onboarding` | `SUPER_ADMIN` | Idempotent transaction; one Staff per application/offer |

Changed terms create a superseding Offer; issued terms are never edited in place. A transition to `DECLINED`, `WITHDRAWN`, or `EXPIRED` is one transaction that also compares and moves the linked Application from `OFFERED` to `REJECTED` with reason code `OFFER_DECLINED`, `OFFER_WITHDRAWN`, or `OFFER_EXPIRED`. It records actor, UTC time and transition metadata and atomically writes the audit/outbox event. The unsuccessful-retention clock starts at that new Application terminal decision's `decisionAt`.

### Staff transitions

| From | To | Allowed actor | Conditions and terminal behaviour |
| --- | --- | --- | --- |
| accepted Offer | `onboarding` | `SUPER_ADMIN` | Unique application and offer links; staff number from atomic sequence |
| `onboarding` | `active` | `SUPER_ADMIN` | Required compliance/onboarding checks recorded |
| `active` | `suspended` | `SUPER_ADMIN` | Effective time and reason required |
| `suspended` | `active` | `SUPER_ADMIN` | Reinstatement approval and reason required |
| `onboarding`, `active`, or `suspended` | `terminated` or `resigned` | `SUPER_ADMIN` | Effective date, initiator, reason/source required; terminal |

Terminal employment records are retained under the employee schedule, not hard-deleted through the ordinary employee API.

## Scheduling and referee tokens

### Candidate scheduling token

- Issuance: only a recruitment role may issue after creating an `invited` booking. Generate 256 bits of randomness and bind an HMAC-SHA-256 envelope to `purpose=interview_schedule`, booking ID, application ID, nonce/JTI, issued-at, expiry, and token version. Default expiry is 72 hours and never later than the last offered slot; configuration must be explicit.
- At rest: store only a keyed hash/HMAC digest of the complete bearer token plus JTI, purpose, expiry, issued/revoked/consumed times and reason. Return plaintext once for delivery. Never store plaintext or a recoverable token.
- Scope and operations: the token may view only the candidate-safe booking summary and offered slots; select one available slot; reschedule within policy; or cancel that booking. It cannot read an application, ATS result, notes, references, other bookings, or staff data.
- Use: exchange the delivered secret for a short-lived, HTTP-only, same-site scheduling session; prefer a URL fragment so the bearer is not sent in the initial request. POST consumes/mutates with CSRF/origin checks. Selection/cancellation is single-use per token version; successful mutation revokes it. Rescheduling issues a new version and revokes the old one.
- Revocation/replay: revoke on booking terminal state, reissue, suspected exposure, candidate change, or administrator action. Verify digest, HMAC, purpose, scope, expiry, status, booking version, and constant-time equality. Atomic compare-and-set prevents replay and double slot allocation. Replays receive a generic response and emit a security event without token material.
- Logging: redact query/body/header bearer values; record token ID/JTI hash prefix, booking ID, result, trusted IP hash, user-agent hash, correlation ID, rate-limit result, and time. Do not log candidate-sensitive form content.

### Referee token distinction

A referee token has `purpose=reference_submit`, is bound to exactly one `ReferenceRequest`, and permits only candidate-safe form retrieval and one completed reference submission. It never schedules interviews. Target storage and replay controls match the candidate token. Its default expiry may remain 14 days as currently encoded in `lib/references.ts`, but completion, expiry, revocation, or reissue makes it unusable. Current full-token persistence in `ReferenceRequest.token` and reuse by resend are gaps; migrate to digest/JTI fields and issue a new token on resend. GET may mark first open but must not consume submission capability; POST completion is atomic and single-use.

## RBAC and endpoint permission matrix

Legend: `Recruitment` is the four recruitment roles; `SA` is `SUPER_ADMIN`; `Candidate`/`Referee` are purpose-scoped token sessions; `SYSTEM` is a separately authenticated job principal. Each cell selects the guard for its principal: portal cells reload the active current `AdminUser` and role; Candidate/Referee cells use only the matching purpose-token guard; SYSTEM cells use only the audience/purpose-scoped cron bearer/job guard. A guard of one principal type never satisfies another.

| Endpoint | Method | Public | Recruitment | SA | Candidate/Referee/SYSTEM | Target rule / current note |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `/api/applications` | POST | Yes | Yes | Yes | — | Public create only; distributed limit, validation, origin and upload controls |
| `/api/applications` | GET | No | Yes | Yes | — | Minimal list; current handler returns full rows |
| `/api/applications/:id` | GET | No | Yes | Yes | — | Restricted detail |
| `/api/applications/:id` | PATCH | No | Yes | Yes | — | Transition command allowlist; no arbitrary status |
| `/api/applications/:id` | DELETE | No | No | No | SYSTEM retention job only | No user-callable hard delete; governed disposal/DSAR command only |
| `/api/staff` | GET/POST | No | No | Yes | — | Employee records, not accounts; current API is only generally authenticated |
| `/api/staff/:id` | GET/PATCH | No | No | Yes | — | Field policy, audit and optimistic concurrency |
| `/api/staff/:id` | DELETE | No | No | No | SYSTEM | Retention workflow only; current hard delete is a gap |
| `/api/admin/staff` | GET/POST | No | No | Yes | — | Portal `AdminUser` accounts |
| `/api/admin/staff/:id` | PATCH | No | No | Yes | — | Preserve last active SA; revoke sessions on security changes |
| `/api/admin/staff/:id` | DELETE | No | No | No | — | Target deactivation/anonymisation only; current delete destroys subject audit rows |
| `/api/references` | GET/POST | No | Yes | Yes | — | List/create with minimal response and new token per delivery |
| `/api/references/:id` | GET/PATCH | No | Yes | Yes | — | Read and command allowlist |
| `/api/references/:id` | DELETE | No | No | No | SYSTEM retention job only | No user-callable hard delete; governed disposal only |
| `/api/references/remind` | POST | No | Yes | Yes | SYSTEM | Manual actor or job principal; current middleware/auth scope must be tightened |
| `/api/references/submit` | GET/POST | No | No | No | Referee only | Purpose-scoped session; GET safe fields, POST one completion |
| `/api/admin/reference-stats` | GET | No | Yes | Yes | — | Current route; target active-user guard and minimised aggregate only |
| `/api/admin/stats` | GET | No | Yes | Yes | — | Exactly `SUPER_ADMIN`, `SERVICE_MANAGER`, `DEPUTY_MANAGER`, `CARE_COORDINATOR`; `QA_MANAGER` denied |
| `/api/admin/audit` | GET | No | No | Yes | — | Current route; paginated, immutable audit read with redaction |
| `/api/interviews` | POST/GET | No | Yes | Yes | — | Target endpoint: create/list bookings |
| `/api/interviews/:id` | GET/PATCH | No | Yes | Yes | — | Target endpoint: detail/transition; no hard delete |
| `/api/interviews/schedule/exchange` | POST | bearer exchange | No | No | Candidate only | Target endpoint: exchange scheduling bearer |
| `/api/interviews/schedule/:id` | GET/POST | No | No | No | Candidate only | Target endpoint: safe view/select/reschedule/cancel within scope |
| `/api/offers` | GET/POST | No | Yes | Yes | — | Target: recruitment list; create draft from eligible application |
| `/api/offers/:id` | GET | No | Yes | Yes | Candidate own offer only | Target: recruitment detail or candidate-safe own-offer detail via offer-purpose token |
| `/api/offers/:id/issue` | POST | No | Yes | Yes | — | Target: recruitment actor approves/issues immutable terms snapshot |
| `/api/offers/:id/respond` | POST | No | No | No | Candidate purpose token only | Target endpoint: one atomic accept/decline |
| `/api/offers/:id/withdraw` | POST | No | Yes | Yes | — | Target: recruitment actor performs reasoned withdrawal and notification |
| `/api/admin/applications/:id/download-pdf` | GET | No | Yes | Yes | — | Audit export, no-store; currently verifies stateless cookie only |
| `/api/admin/applications/:id/download-all` | GET | No | Yes | Yes | — | Audit export, private CV stream, no-store |
| `/api/exports/recruitment` | POST/GET | No | No | Yes | — | Target async export; expiry, watermark, purpose and download audit |
| `/api/cron/reference-reminders` | POST | No | No | No | SYSTEM | Target POST with rotated job credential/mTLS; current GET and localhost bypass are gaps |
| `/api/cron/expire-references` | POST | No | No | No | SYSTEM | Same; idempotent and audited |
| `/api/cron/expire-offers` | POST | No | No | No | SYSTEM | Target: expire due issued Offers and atomically reject linked Applications |

`QA_MANAGER` has no recruitment or employee-record access unless a later, documented purpose grants a specific read-only permission.

## Data classification

| Class | Examples | Required handling |
| --- | --- | --- |
| Restricted | Health/conviction details, PVG, share codes, visa, NI/pay, safeguarding/disciplinary references | Field-level least privilege, encryption, redaction, immutable access/change audit |
| Confidential | Identity/contact/address/DOB, CV, history, references, interview/offer data | RBAC, minimised responses, private storage, controlled export and retention |
| Internal | ATS output, screening/admin notes, workflow status, staff number | Portal only, auditable changes, no candidate disclosure except lawful explanation |
| Public | Published job title, description, type, location | Public recruitment pages only |

Consent flags are evidence, not permission for unrelated processing or indefinite retention.

## Private CV upload and download

- Upload into a non-public, non-executable object store/container with random server-side object keys. Never write below `public/`, preserve a sanitised display name separately, disable content sniffing, and serve only through an authorised download handler.
- Enforce size before and while streaming; allow only approved formats. Verify magic bytes/content signature and parseability independently of extension and client MIME. Reject archives, polyglots, macros/active content where unsupported, path components, control characters, and mismatches.
- New objects enter quarantine. Malware scan asynchronously with pinned scanner/signature version; only a clean verdict promotes the object. Failed, timed-out, or unavailable scans remain inaccessible and alert operators. Store checksum, detected type, size, scan result/version/time, retention owner, and uploader/application ID.
- Downloads re-authorise the current active user and role on every request, audit purpose and result, stream from private storage, use `Content-Disposition: attachment`, safe filename, `nosniff`, `no-store`, and no stable public URL. ZIP/PDF exports inherit all restrictions and expire.
- Disposal deletes/quarantines the object, derivatives, export copies, and database locator; records immutable evidence containing object ID/checksum, policy/case, actor/job, requested/completed time, result, and backup expiry—not the content.

## Domain definitions and relations

- `AdminUser`: portal identity and audit actor; not an employee record.
- `Staff`: employee record; does not grant portal access.
- `JobApplication`: candidate submission and recruitment decision aggregate. ATS output is decision support only.
- `ReferenceRequest`: one referee request/response for one application.
- `InterviewBooking` and `Offer`: required target aggregates; absent today.
- `AuditLog`: append-only security and business event, not mutable operational notes.

Target Prisma relations: `JobApplication 1—* ReferenceRequest`, `JobApplication 1—0..* InterviewBooking`, `JobApplication 1—0..* Offer`, `JobApplication 1—0..1 Staff`, `Offer 1—0..1 Staff`, and `Staff 1—* StaffDocument`, all with explicit foreign keys and intentional `onDelete` behaviour. Current `ReferenceRequest.applicationId` and `Staff.applicationId` are not foreign keys despite comments in `prisma/schema.prisma`; only `StaffDocument.staffId` and `AuditLog.userId` shown there are current relations. Recruitment aggregates use restrict/soft-delete, never accidental cascade. Audit actor history must survive account deactivation/deletion through a nullable or immutable actor snapshot strategy.

## API contracts

All writes use schema validation, enum/transition commands, idempotency key where retryable, optimistic version, transaction, and stable JSON errors. `POST /api/applications` remains multipart and requires role/name/email/phone; CV limit is 5 MB unless a reviewed configuration changes it. Read lists are paginated and field-minimised. Downloads are audited private streams. Status changes are commands, not arbitrary partial writes. Application-to-Staff conversion atomically verifies accepted Offer and uniqueness, allocates a sequence-backed staff number, creates Staff, and records linked transition/audit events.

## Retention and DSAR

### Deterministic clocks

- Rejected candidate: dispose at `latest terminal decisionAt + 6 calendar months` UTC. An original `finalDecisionAt` remains immutable; a valid superseding rejection contributes a new terminal decision event rather than changing it.
- Withdrawn candidate: dispose the unsuccessful recruitment record at `withdrawnAt + 6 calendar months` UTC.
- Successful candidate: dispose the recruitment record at `employmentEndedAt + 6 years`; `employmentEndedAt` is required before the clock can run.
- Referee response: if the candidate is unsuccessful, dispose at the candidate's six-month due date; if successful, dispose at `employmentEndedAt + 6 years`.
- Candidate/referee token digests: dispose `30 days after expiresAt` (revoked/consumed state does not extend this clock).
- Generated exports: dispose `24 hours after createdAt`. Quarantined/rejected uploads: dispose `7 days after quarantinedAt`.
- Backups: expire no later than `35 days after primary deletion`; restoration must reapply tombstones before access.
- Audit events: retain `7 years after occurredAt`, subject to a scoped legal hold.

### Legal holds

A hold records `holdId`, scope selectors, authority/reason, owner, created/effective/review/released times, and actor. It freezes only matched artifacts before disposal, wins over ordinary retention, is reviewed on schedule, and creates no blanket indefinite retention. Release recalculates the due date from the original clock; it does not restart retention. Every skip/release is audited.

### DSAR cases and artifact inventory

A DSAR case records identity-verification state, request type (access, rectification, restriction, objection, erasure), received/due/completed times, owner, scope/search terms, decisions/exemptions, communications, and evidence. Discovery covers application rows, ATS input/output/explanation, CV/object versions, references (with third-party/confidential redaction), interview/offer events, emails, audit/access records as lawfully disclosable, generated PDFs/ZIPs, caches, quarantine, and backup/tombstone references. Exports are encrypted, access-limited, time-bound, and download-audited. Erasure is blocked or narrowed by lawful retention/hold with recorded rationale. Disposal evidence records artifact ID/type/checksum, policy/case/hold decision, actor/job, attempt/completion time, outcome and retry; it contains no deleted sensitive payload.

## Audit contract

Required events include login success/failure/lockout/logout/session revocation; account create/role/active/password/delete attempt; application create/view-sensitive/update/transition/reopen/disposal; ATS run/version/result and human override; reference create/send/open/remind/complete/expire/revoke; interview token issue/exchange/replay/revoke and booking create/schedule/reschedule/cancel/outcome; offer draft/approve/issue/respond/withdraw/expire; Staff conversion and every employment/compliance change; CV upload/scan/promote/download/dispose; export request/create/download/expire; DSAR/hold actions; cron start/result/failure; and denied authorisation/CSRF/rate-limit events.

Each event contains immutable event ID, UTC time, action/outcome, actor type and stable ID plus role snapshot, subject/entity type and ID, from/to and reason code where applicable, source, request/correlation/idempotency IDs, trusted IP and user-agent hashes, policy/schema version, and redacted structured details. Never store passwords, session/bearer/CSRF secrets, CV/reference contents, health/conviction text, share codes, or full exported payloads. Protect logs with append-only permissions, integrity/tamper evidence, encryption, monitored access, defined retention, and export to an independent sink. Business transactions and their audit use an atomic outbox or same transaction with monitored delivery; audit failure fails sensitive writes.

Current `AuditLog` permits deletion through its `AdminUser` relation, and `app/api/admin/staff/[id]/route.ts` explicitly deletes subject logs before the account. Target behaviour forbids that. Deactivate accounts and preserve actor snapshots; corrections append events and never rewrite/delete history.

## Phase acceptance criteria

Each phase is binary: all listed tests pass and named artifacts exist, or the phase is not accepted. Until a dedicated test script exists, tests are executable with Node's test runner; the repository-wide gates are `npm run typecheck` and `npm run build`.

### Phase 1 — security boundary

- Objective: inventory and secure every current cookie-authenticated protected handler group: `/api/admin/**`, `/api/applications/**`, admin methods under `/api/references/**`, `/api/staff/**`, protected blog/review mutations, and messages/stats/audit/download endpoints. Classify separately every public auth endpoint, public application/review/contact submission, public read, and purpose-token referee submission; none inherits portal authority merely because middleware bypasses it.
- Artifacts: production-wired active-`AdminUser` portal guard, hardened existing referee-purpose guard, CRON bearer/job guard, revocable portal sessions, CSRF/origin guard, route permission policy, `docs/security/API_ROUTE_INVENTORY.md` listing every `app/api/**/route.ts` method with principal and exact allowed roles, and security tests. Candidate-token code/guard is Phase 3 only. New session/referee token metadata schema is Phase 2; candidate scheduling-token metadata/schema is Phase 3. No other schema/domain migration is owned here.
- Tests: inventory has every current `app/api` method exactly once and no unclassified endpoint; every protected inventory cell has allow/deny coverage; active portal-user reload/current role are enforced; inactive/role-changed/revoked/expired sessions fail; referee tokens never become AdminUsers; SYSTEM is audience/purpose scoped; forged cookies and cross-origin mutations fail; cron has no localhost bypass. Preserve existing rate limits, but never use arbitrary client-supplied proxy headers as authorisation evidence.
- Commands: `node scripts/audit-route-inventory.mjs --check`; `node --test tests/security/auth-rbac.test.mjs tests/security/route-inventory.test.mjs tests/security/csrf.test.mjs`; `npm run typecheck`; `npm run build`. All commands, including build, must pass.

### Phase 2 — schema, relations, and lifecycle migration

- Artifacts: Prisma enums/models for lifecycle/transition/audit, `InterviewBooking`, `Offer`, revocable session metadata and hardened referee-token metadata; real foreign keys; populated legacy fixture; mapping report; forward migration and tested rollback/recovery procedure. Candidate scheduling-token schema remains Phase 3.
- Tests: map every known legacy application/reference/Staff status; fail fast and report every unknown status or orphan scalar ID before writes; run against a populated legacy fixture; assert pre/post row counts, relation/link counts and identifiers; verify allowed/disallowed transitions and required actor/time/reason/source; ATS fail stays reviewable; FK/restrict behaviour passes. Rehearse both `npx prisma migrate deploy` and rollback/recovery on a disposable production-like database.
- Commands: `node --test tests/recruitment/migration-fixture.test.mjs tests/recruitment/lifecycle.test.mjs tests/recruitment/relations.test.mjs`; `npx prisma validate`; `npx prisma migrate deploy`; `npm run typecheck`; `npm run build`.

### Phase 3 — private files, tokens, and scheduling

- Artifacts: private object-store adapter, quarantine/scanner workflow, secure download, production-wired candidate purpose-token guard plus scheduling-token metadata/schema, shared digest-token primitives, interview APIs/UI contract and threat model. Referee guard hardening is already production-wired in Phase 1 and its persistence migration is Phase 2.
- Tests: public URL cannot fetch CV; MIME/extension mismatch and malware fixture quarantine; clean file promotes; unauthorised download fails and authorised download audits; expired/revoked/wrong-purpose/replayed tokens fail; concurrent slot selection has one winner; logs contain no supplied token sentinel.
- Commands: `node --test tests/recruitment/files.test.mjs tests/recruitment/tokens-interviews.test.mjs`; `npm run typecheck`; `npm run build`.

### Phase 4 — references, offers, and Staff conversion

- Artifacts: reference command handlers, Offer service/endpoints, notification/outbox, sequence-backed conversion, portal workflow.
- Tests: reference terminal/reissue matrix; one-use referee submission; issued Offer terms immutable; response single-use; only accepted Offer converts; retries are idempotent; concurrent conversion yields exactly one Staff and one sequence-backed staff number; partial email/database failure reconciles without duplicate delivery or Staff.
- Commands: `node --test tests/recruitment/references.test.mjs tests/recruitment/offers-conversion.test.mjs`; `npm run typecheck`; `npm run build`.

### Phase 5 — retention, DSAR, legal hold, and audit

- Artifacts: versioned retention schedule, artifact registry, hold/DSAR/disposal services and runbooks, append-only audit/outbox and independent sink evidence, plus distributed limiter and trusted-client-address module/runbook. Client address precedence is: platform-provided `x-nf-client-connection-ip`; otherwise the first `x-forwarded-for` hop only when `NETLIFY=true`; otherwise the server-observed remote address; otherwise `unknown`. No other forwarded header is trusted.
- Limiter contract: login is 10 attempts/15 minutes per IP+normalised account; public application is 5/hour per IP+normalised email; purpose-token endpoints are 30/15 minutes per token digest. Authentication and purpose-token paths fail closed if the limiter store is unavailable. Public application submission fails open only with an alert and auditable degraded-mode event.
- Tests: exact six-calendar-month rejected/withdrawn boundaries and superseding-correction clock; hold prevents matched deletion and release uses original clock; row/file/export/tombstone disposal evidence; backup restore reapplies tombstones; DSAR inventory/redaction/expiry; audit survives account deactivation and deletion attempt; secret sentinel absent from logs; proxy-precedence/spoof tests; counters are shared across two workers; exact limit/key/window tests; fail-closed and fail-open-with-alert modes.
- Commands: `node --test tests/compliance/retention-dsar.test.mjs tests/compliance/audit.test.mjs tests/security/trusted-proxy-rate-limit.test.mjs`; `npm run typecheck`; `npm run build`.

### Phase 6 — migration, operations, and release

- Artifacts: rehearsed migration and rollback results, data reconciliation report, security/privacy review, monitoring/alerts/dashboard, restore test, incident and token-key-rotation runbooks, signed acceptance record.
- Tests: production-like migration preserves counts/links/checksums and identifies every orphan; rollback meets stated recovery objective; load/replay/race tests pass; failover limiter/session revocation works; restore retains holds/tombstones/audit integrity; route inventory matches permission matrix with no unclassified endpoint.
- Commands: `node --test tests/recruitment/release-regression.test.mjs tests/security/route-inventory.test.mjs`; `npx prisma validate`; `npm run typecheck`; `npm run build`.

## Anti-patterns

- Letting ATS `fail` make the final rejection decision.
- Confusing `AdminUser` portal accounts with `Staff` employee records.
- Authorising only in middleware/UI, trusting stale cookie roles, or retaining emergency fallback identities as normal access.
- Storing bearer tokens plaintext, putting them in logs/query analytics, sharing token purposes, or allowing replay.
- Public/executable CV storage, trusting extension/MIME, serving before malware clearance, or leaving derivatives after disposal.
- Arbitrary status strings, invalid jumps, mutable terminal decisions, non-atomic conversion, or count-based identifiers.
- Assuming commented scalar IDs are foreign keys.
- Hard-deleting rows while leaving files, exports, references, caches, backups, or audit evidence.
- Deleting audit history with an account, logging sensitive payloads, or accepting audit loss as non-fatal.
- Using consent for indefinite retention, restarting clocks on holds, or applying one hold to unrelated records.
- Treating an empty collection returned after a database error as authoritative “no records.”
