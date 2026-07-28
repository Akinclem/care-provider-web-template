-- Populated pre-Phase-2 fixture. Apply after the two legacy migrations and
-- before 20260719090000_recruitment_lifecycle.
INSERT INTO "JobApplication" (id, role, status, title, "firstName", "lastName", "dateOfBirth", nationality, email, phone, address, city, postcode, "atsResult", "updatedAt") VALUES
('legacy-app-new','Care Worker','new','Ms','App','New','1990-01-01','British','new@example.test','1','1 Test St','Glasgow','G1 1AA','pending',CURRENT_TIMESTAMP),
('legacy-app-submitted','Care Worker','submitted','Ms','App','Submitted','1990-01-01','British','submitted@example.test','2','1 Test St','Glasgow','G1 1AA','pass',CURRENT_TIMESTAMP),
('legacy-app-screening','Care Worker','screening','Ms','App','Screening','1990-01-01','British','screening@example.test','3','1 Test St','Glasgow','G1 1AA','review',CURRENT_TIMESTAMP),
('legacy-app-reviewed','Care Worker','reviewed','Ms','App','Reviewed','1990-01-01','British','reviewed@example.test','4','1 Test St','Glasgow','G1 1AA','fail',CURRENT_TIMESTAMP),
('legacy-app-shortlisted','Care Worker','shortlisted','Ms','App','Shortlisted','1990-01-01','British','shortlisted@example.test','5','1 Test St','Glasgow','G1 1AA','pass',CURRENT_TIMESTAMP),
('legacy-app-invited','Care Worker','interview_invited','Ms','App','Invited','1990-01-01','British','invited@example.test','6','1 Test St','Glasgow','G1 1AA','pass',CURRENT_TIMESTAMP),
('legacy-app-booked','Care Worker','interview_booked','Ms','App','Booked','1990-01-01','British','booked@example.test','7','1 Test St','Glasgow','G1 1AA','pass',CURRENT_TIMESTAMP),
('legacy-app-offered','Care Worker','offered','Ms','App','Offered','1990-01-01','British','offered@example.test','8','1 Test St','Glasgow','G1 1AA','pass',CURRENT_TIMESTAMP),
('legacy-app-rejected','Care Worker','rejected','Ms','App','Rejected','1990-01-01','British','rejected@example.test','9','1 Test St','Glasgow','G1 1AA','fail',CURRENT_TIMESTAMP),
('legacy-app-withdrawn','Care Worker','withdrawn','Ms','App','Withdrawn','1990-01-01','British','withdrawn@example.test','10','1 Test St','Glasgow','G1 1AA','review',CURRENT_TIMESTAMP);

INSERT INTO "ReferenceRequest" (id, "applicationId", "applicantName", "applicantRole", "refereeName", "refereeEmail", "refereeOrg", "refereeRelation", token, status, "expiresAt", "updatedAt") VALUES
('legacy-ref-pending','legacy-app-new','App New','Care Worker','Ref One','ref1@example.test','Test Org','Manager','legacy-token-1','pending',CURRENT_TIMESTAMP + INTERVAL '14 days',CURRENT_TIMESTAMP),
('legacy-ref-sent','legacy-app-reviewed','App Reviewed','Care Worker','Ref Two','ref2@example.test','Test Org','Manager','legacy-token-2','sent',CURRENT_TIMESTAMP + INTERVAL '14 days',CURRENT_TIMESTAMP),
('legacy-ref-opened','legacy-app-shortlisted','App Shortlisted','Care Worker','Ref Three','ref3@example.test','Test Org','Manager','legacy-token-3','opened',CURRENT_TIMESTAMP + INTERVAL '14 days',CURRENT_TIMESTAMP),
('legacy-ref-completed','legacy-app-offered','App Offered','Care Worker','Ref Four','ref4@example.test','Test Org','Manager','legacy-token-4','completed',CURRENT_TIMESTAMP + INTERVAL '14 days',CURRENT_TIMESTAMP),
('legacy-ref-expired','legacy-app-rejected','App Rejected','Care Worker','Ref Five','ref5@example.test','Test Org','Manager','legacy-token-5','expired',CURRENT_TIMESTAMP - INTERVAL '1 day',CURRENT_TIMESTAMP);

INSERT INTO "Staff" (id, "applicationId", "staffNumber", title, "firstName", "lastName", "dateOfBirth", nationality, email, phone, address, city, postcode, role, status, "atsResult", "updatedAt") VALUES
('legacy-staff-onboarding','legacy-app-submitted','ZAC-F001','Ms','Staff','Onboarding','1990-01-01','British','staff1@example.test','1','1 Test St','Glasgow','G1 1AA','Care Worker','onboarding','pass',CURRENT_TIMESTAMP),
('legacy-staff-active','legacy-app-screening','ZAC-F002','Ms','Staff','Active','1990-01-01','British','staff2@example.test','2','1 Test St','Glasgow','G1 1AA','Care Worker','active','pass',CURRENT_TIMESTAMP),
('legacy-staff-suspended','legacy-app-booked','ZAC-F003','Ms','Staff','Suspended','1990-01-01','British','staff3@example.test','3','1 Test St','Glasgow','G1 1AA','Care Worker','suspended','review',CURRENT_TIMESTAMP),
('legacy-staff-terminated','legacy-app-offered','ZAC-F004','Ms','Staff','Terminated','1990-01-01','British','staff4@example.test','4','1 Test St','Glasgow','G1 1AA','Care Worker','terminated','fail',CURRENT_TIMESTAMP),
('legacy-staff-resigned','legacy-app-withdrawn','ZAC-F005','Ms','Staff','Resigned','1990-01-01','British','staff5@example.test','5','1 Test St','Glasgow','G1 1AA','Care Worker','resigned','pending',CURRENT_TIMESTAMP);
