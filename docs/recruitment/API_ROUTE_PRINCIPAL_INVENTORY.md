# API Route Principal Inventory

Generated policy inventory. Middleware is defence in depth; the handler-level guard shown here is authoritative. Cookie-authenticated mutations require strict same-origin and CSRF validation.

| Route | Method | Principal | Exact roles / scope | Notes |
| --- | --- | --- | --- | --- |
| `/api/admin/applications/[id]/cv` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR | Private CV download |
| `/api/admin/applications/[id]/download-all` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/applications/[id]/download-pdf` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/applications/[id]/offers` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/applications/[id]/offers/latest/download-pdf` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/audit` | GET | PORTAL | SUPER_ADMIN |  |
| `/api/admin/blog/upload` | DELETE | DENIED | None | Returns 405 |
| `/api/admin/blog/upload` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER |  |
| `/api/admin/blog/upload` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER |  |
| `/api/admin/careers` | GET | PORTAL | SUPER_ADMIN |  |
| `/api/admin/careers` | POST | PORTAL | SUPER_ADMIN |  |
| `/api/admin/careers/[id]` | DELETE | PORTAL | SUPER_ADMIN | DELETE archives by setting active=false |
| `/api/admin/careers/[id]` | PUT | PORTAL | SUPER_ADMIN | DELETE archives by setting active=false |
| `/api/admin/interviews/book` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER |  |
| `/api/admin/interviews/slots` | DELETE | PORTAL | SUPER_ADMIN, SERVICE_MANAGER |  |
| `/api/admin/interviews/slots` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER |  |
| `/api/admin/interviews/slots` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER |  |
| `/api/admin/messages` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/messages/[id]` | DELETE | DENIED | None | Returns 405 |
| `/api/admin/messages/[id]` | PATCH | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/reference-stats` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/references/[id]/download-pdf` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/staff` | GET | PORTAL | SUPER_ADMIN |  |
| `/api/admin/staff` | POST | PORTAL | SUPER_ADMIN |  |
| `/api/admin/staff/[id]` | DELETE | DENIED | None | Returns 405; deactivate instead |
| `/api/admin/staff/[id]` | PATCH | PORTAL | SUPER_ADMIN |  |
| `/api/admin/stats` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/admin/test-graph` | GET | PORTAL | SUPER_ADMIN |  |
| `/api/applications` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/applications` | POST | PUBLIC | None | Same-origin multipart submission |
| `/api/applications/[id]` | DELETE | PORTAL | SUPER_ADMIN |  |
| `/api/applications/[id]` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/applications/[id]` | PATCH | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/auth/check` | GET | PUBLIC/OPTIONAL PORTAL | Any active portal role |  |
| `/api/auth/csrf` | GET | PUBLIC | None | CSRF bootstrap |
| `/api/auth/login` | POST | PUBLIC | None | Same-origin credential exchange |
| `/api/auth/logout` | POST | PORTAL | Any active portal role | CSRF required |
| `/api/blog` | GET | PUBLIC/PORTAL | Published public; all requires blog roles | Draft query reloads portal principal |
| `/api/blog` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER |  |
| `/api/blog/[id]` | DELETE | DENIED | None | Returns 405; unpublish instead |
| `/api/blog/[id]` | GET | PUBLIC/PORTAL | Published public; draft requires blog roles |  |
| `/api/blog/[id]` | PATCH | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER |  |
| `/api/blog/seed` | POST | PORTAL | SUPER_ADMIN |  |
| `/api/candidate/interviews` | GET | PUBLIC | None |  |
| `/api/candidate/interviews` | POST | PUBLIC | None |  |
| `/api/candidate/interviews/rsvp` | GET | PUBLIC | None |  |
| `/api/candidate/offer/[token]` | POST | PUBLIC | None |  |
| `/api/chat` | POST | PUBLIC | None | Same-origin public request |
| `/api/contact` | POST | PUBLIC | None | Same-origin submission |
| `/api/cron/expire-references` | GET | SYSTEM | purpose=expire-references; aud=recruitment |  |
| `/api/cron/process-outbox` | GET | SYSTEM | purpose=process-outbox; aud=recruitment |  |
| `/api/cron/reference-reminders` | GET | SYSTEM | purpose=reference-reminders; aud=recruitment |  |
| `/api/cron/retention` | GET | SYSTEM | purpose=retention; aud=recruitment |  |
| `/api/debug/login-check` | GET | DENIED | None | Always 405 |
| `/api/free-assessment` | POST | PUBLIC | None | Same-origin submission |
| `/api/privacy/dsar` | DELETE | PORTAL | SUPER_ADMIN |  |
| `/api/privacy/dsar` | GET | PORTAL | SUPER_ADMIN |  |
| `/api/reference/[token]` | GET | REFEREE | purpose=reference_submit; one ReferenceRequest | Never constructs AdminUser |
| `/api/reference/[token]` | POST | REFEREE | purpose=reference_submit; one ReferenceRequest | Never constructs AdminUser |
| `/api/references` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/references` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/references/[id]` | DELETE | DENIED | None | Returns 405 |
| `/api/references/[id]` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/references/[id]` | PATCH | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/references/remind` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/references/submit` | GET | REFEREE | purpose=reference_submit; one ReferenceRequest | Never constructs AdminUser |
| `/api/references/submit` | POST | REFEREE | purpose=reference_submit; one ReferenceRequest | Never constructs AdminUser |
| `/api/reviews` | GET | PUBLIC | None | Approved reviews only |
| `/api/reviews` | POST | PUBLIC | None | Same-origin submission |
| `/api/reviews/[id]` | DELETE | DENIED | None | Returns 405 |
| `/api/reviews/[id]` | PATCH | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, QA_MANAGER |  |
| `/api/staff` | GET | PORTAL | SUPER_ADMIN |  |
| `/api/staff` | POST | PORTAL | SUPER_ADMIN |  |
| `/api/staff/[id]` | DELETE | PORTAL | SUPER_ADMIN |  |
| `/api/staff/[id]` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/staff/[id]` | PATCH | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/staff/[id]/activate` | POST | PORTAL | SUPER_ADMIN |  |
| `/api/staff/[id]/documents` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/staff/[id]/documents` | POST | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/staff/[id]/documents/[docId]` | DELETE | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
| `/api/staff/[id]/documents/[docId]/download` | GET | PORTAL | SUPER_ADMIN, SERVICE_MANAGER, DEPUTY_MANAGER, CARE_COORDINATOR |  |
