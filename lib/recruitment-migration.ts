export const LEGACY_APPLICATION_STATUS_MAP = Object.freeze({
    new: "SUBMITTED", submitted: "SUBMITTED", screening: "SCREENING", reviewed: "REVIEWED",
    shortlisted: "SHORTLISTED", interview_invited: "INTERVIEW_INVITED",
    interview_booked: "INTERVIEW_BOOKED", offered: "OFFERED", rejected: "REJECTED", withdrawn: "WITHDRAWN",
} as const);

export const LEGACY_REFERENCE_STATUS_MAP = Object.freeze({
    pending: "PENDING", sent: "SENT", opened: "OPENED", completed: "COMPLETED", expired: "EXPIRED", revoked: "REVOKED",
} as const);

export const LEGACY_STAFF_STATUS_MAP = Object.freeze({
    onboarding: "ONBOARDING", active: "ACTIVE", suspended: "SUSPENDED", terminated: "TERMINATED", resigned: "RESIGNED",
} as const);

export const LEGACY_ATS_RESULT_MAP = Object.freeze({ pending: "PENDING", pass: "PASS", review: "REVIEW", fail: "FAIL" } as const);

export type LegacyRecruitmentFixture = {
    applications: Array<{ id: string; status: string; atsResult: string }>;
    references: Array<{ id: string; applicationId: string; status: string }>;
    staff: Array<{ id: string; applicationId: string; status: string; atsResult: string }>;
};

export type MigrationPreflight = {
    unknownApplicationStatuses: string[];
    unknownApplicationAtsResults: string[];
    unknownReferenceStatuses: string[];
    unknownStaffStatuses: string[];
    unknownStaffAtsResults: string[];
    orphanReferenceIds: string[];
    orphanStaffIds: string[];
};

function unknown(values: string[], mapping: Readonly<Record<string, string>>): string[] {
    return [...new Set(values.filter((value) => !(value in mapping)))].sort();
}

export function preflightLegacyRecruitment(fixture: LegacyRecruitmentFixture): MigrationPreflight {
    const applicationIds = new Set(fixture.applications.map(({ id }) => id));
    return {
        unknownApplicationStatuses: unknown(fixture.applications.map(({ status }) => status), LEGACY_APPLICATION_STATUS_MAP),
        unknownApplicationAtsResults: unknown(fixture.applications.map(({ atsResult }) => atsResult), LEGACY_ATS_RESULT_MAP),
        unknownReferenceStatuses: unknown(fixture.references.map(({ status }) => status), LEGACY_REFERENCE_STATUS_MAP),
        unknownStaffStatuses: unknown(fixture.staff.map(({ status }) => status), LEGACY_STAFF_STATUS_MAP),
        unknownStaffAtsResults: unknown(fixture.staff.map(({ atsResult }) => atsResult), LEGACY_ATS_RESULT_MAP),
        orphanReferenceIds: fixture.references.filter(({ applicationId }) => !applicationIds.has(applicationId)).map(({ id }) => id).sort(),
        orphanStaffIds: fixture.staff.filter(({ applicationId }) => !applicationIds.has(applicationId)).map(({ id }) => id).sort(),
    };
}

export function assertLegacyRecruitmentReady(fixture: LegacyRecruitmentFixture): void {
    const report = preflightLegacyRecruitment(fixture);
    const failures = Object.entries(report).filter(([, values]) => values.length > 0);
    if (failures.length) throw new Error(`Recruitment migration preflight failed: ${JSON.stringify(Object.fromEntries(failures))}`);
}

export function mapLegacyRecruitmentFixture(fixture: LegacyRecruitmentFixture) {
    assertLegacyRecruitmentReady(fixture);
    return {
        applications: fixture.applications.map((row) => ({ ...row, status: LEGACY_APPLICATION_STATUS_MAP[row.status as keyof typeof LEGACY_APPLICATION_STATUS_MAP], atsResult: LEGACY_ATS_RESULT_MAP[row.atsResult as keyof typeof LEGACY_ATS_RESULT_MAP] })),
        references: fixture.references.map((row) => ({ ...row, status: LEGACY_REFERENCE_STATUS_MAP[row.status as keyof typeof LEGACY_REFERENCE_STATUS_MAP] })),
        staff: fixture.staff.map((row) => ({ ...row, status: LEGACY_STAFF_STATUS_MAP[row.status as keyof typeof LEGACY_STAFF_STATUS_MAP], atsResult: LEGACY_ATS_RESULT_MAP[row.atsResult as keyof typeof LEGACY_ATS_RESULT_MAP] })),
    };
}

export function recruitmentReconciliation(before: LegacyRecruitmentFixture, after: ReturnType<typeof mapLegacyRecruitmentFixture>) {
    const ids = (rows: Array<{ id: string }>) => rows.map(({ id }) => id).sort();
    return {
        rowCounts: {
            applications: [before.applications.length, after.applications.length],
            references: [before.references.length, after.references.length],
            staff: [before.staff.length, after.staff.length],
        },
        identifiersPreserved: JSON.stringify(ids(before.applications)) === JSON.stringify(ids(after.applications)) &&
            JSON.stringify(ids(before.references)) === JSON.stringify(ids(after.references)) &&
            JSON.stringify(ids(before.staff)) === JSON.stringify(ids(after.staff)),
        referenceLinks: after.references.filter((row) => after.applications.some((application) => application.id === row.applicationId)).length,
        staffLinks: after.staff.filter((row) => after.applications.some((application) => application.id === row.applicationId)).length,
    };
}

