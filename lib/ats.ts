/**
 * ATS (Applicant Tracking System) Screening Engine
 * Scores and screens job applications for Care Business Group.
 *
 * Scoring is out of 100 points across 7 weighted categories.
 * Mandatory disqualifiers (e.g. no right to work) trigger auto-rejection.
 */

// ── Role Definitions & Requirements ──

export const ROLE_DEFINITIONS: Record<
    string,
    {
        title: string;
        type: string;
        location: string;
        desc: string;
        requiresDriving: boolean;
        requiresNMC: boolean;
        requiresSSSC: boolean;
        minExperienceYears: number;
        preferredQualifications: string[];
        weightOverrides?: Partial<ScoringWeights>;
    }
> = {
    "domiciliary-care-assistant": {
        title: "Domiciliary Care Assistant",
        type: "Full-time / Part-time",
        location: "Scotland",
        desc: "Deliver personal care, medication support, and companionship to clients in their own homes.",
        requiresDriving: true,
        requiresNMC: false,
        requiresSSSC: false,
        minExperienceYears: 0,
        preferredQualifications: ["SVQ 2 Social Services and Healthcare", "First Aid", "Manual Handling", "Medication Administration"],
    },
    "live-in-carer": {
        title: "Live-In Carer",
        type: "Full-time (rotational)",
        location: "Scotland",
        desc: "Provide 24/7 dedicated care, living in the client's home on a rotational basis.",
        requiresDriving: false,
        requiresNMC: false,
        requiresSSSC: false,
        minExperienceYears: 1,
        preferredQualifications: ["SVQ 2 Social Services and Healthcare", "SVQ 3 Social Services and Healthcare", "First Aid", "Moving & Handling"],
        weightOverrides: { experience: 25, qualifications: 15 },
    },
    "senior-care-professional": {
        title: "Senior Care Professional",
        type: "Full-time",
        location: "Scotland",
        desc: "Lead care delivery, mentor junior staff, and conduct client assessments and reviews.",
        requiresDriving: true,
        requiresNMC: false,
        requiresSSSC: true,
        minExperienceYears: 2,
        preferredQualifications: ["SVQ 3 Social Services and Healthcare", "SVQ 4 Social Services and Healthcare", "PDA Supervision", "First Aid"],
        weightOverrides: { experience: 25, qualifications: 20, sssc: 15 },
    },
    "care-coordinator": {
        title: "Care Coordinator",
        type: "Full-time (Office-based)",
        location: "Head Office, Scotland",
        desc: "Manage care schedules, liaise with families, and ensure smooth service delivery.",
        requiresDriving: false,
        requiresNMC: false,
        requiresSSSC: true,
        minExperienceYears: 2,
        preferredQualifications: ["SVQ 4 Social Services and Healthcare", "HNC Social Services", "Care Management Qualification"],
        weightOverrides: { driving: 0, availability: 5, qualifications: 25, experience: 25 },
    },
    "dementia-care-specialist": {
        title: "Dementia Care Specialist",
        type: "Full-time / Part-time",
        location: "Scotland",
        desc: "Provide specialist support for individuals living with dementia and Alzheimer's disease.",
        requiresDriving: true,
        requiresNMC: false,
        requiresSSSC: true,
        minExperienceYears: 2,
        preferredQualifications: ["SVQ 3 Social Services and Healthcare", "Dementia Champion Training", "Promoting Excellence Framework", "SSSC Dementia Specialist"],
        weightOverrides: { qualifications: 25, experience: 25 },
    },
    "complex-care-nurse": {
        title: "Complex Care Nurse",
        type: "Full-time / Part-time",
        location: "Scotland",
        desc: "Provide clinical nursing care for individuals with complex health needs in community settings.",
        requiresDriving: true,
        requiresNMC: true,
        requiresSSSC: false,
        minExperienceYears: 2,
        preferredQualifications: ["Nursing Degree (Adult/Mental Health)", "NMC Registration", "Clinical Assessment Skills", "Tracheostomy Care", "PEG Feeding"],
        weightOverrides: { qualifications: 25, experience: 20, sssc: 0 },
    },
    "support-worker": {
        title: "Support Worker",
        type: "Full-time / Part-time",
        location: "Scotland",
        desc: "Support individuals with disabilities or additional needs to live independently.",
        requiresDriving: false,
        requiresNMC: false,
        requiresSSSC: false,
        minExperienceYears: 0,
        preferredQualifications: ["SVQ 2 Social Services and Healthcare", "First Aid", "CALM Training", "Positive Behaviour Support"],
    },
};

// Slug from title
export function roleSlug(title: string): string {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// Get role definition from title
export function getRoleDefinition(roleTitle: string) {
    const slug = roleSlug(roleTitle);
    return ROLE_DEFINITIONS[slug] || null;
}

function normalizePreferredQualifications(value: unknown, fallback: string[] = []): string[] {
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }

    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return fallback;

        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) {
                return parsed.map((item) => String(item).trim()).filter(Boolean);
            }
            return fallback;
        } catch {
            // Fall through to comma/newline parsing.
        }

        return trimmed
            .split(/[\n,]+/)
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return fallback;
}

function parseWeightOverrides(value: unknown): Partial<ScoringWeights> {
    if (!value) return {};

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
                ? parsed as Partial<ScoringWeights>
                : {};
        } catch {
            return {};
        }
    }

    return typeof value === "object" && value !== null && !Array.isArray(value)
        ? value as Partial<ScoringWeights>
        : {};
}

// ── Scoring Weights (default) ──

interface ScoringWeights {
    pvg: number;
    sssc: number;
    qualifications: number;
    experience: number;
    availability: number;
    driving: number;
    fitness: number;
}

const DEFAULT_WEIGHTS: ScoringWeights = {
    pvg: 20,
    sssc: 10,
    qualifications: 20,
    experience: 20,
    availability: 10,
    driving: 10,
    fitness: 10,
};

// ── Scoring Breakdown ──

export interface ATSBreakdown {
    rightToWork: { score: number; max: number; note: string };
    pvg: { score: number; max: number; note: string };
    sssc: { score: number; max: number; note: string };
    qualifications: { score: number; max: number; note: string };
    experience: { score: number; max: number; note: string };
    availability: { score: number; max: number; note: string };
    driving: { score: number; max: number; note: string };
    fitness: { score: number; max: number; note: string };
}

export interface ATSResult {
    score: number;         // 0-100
    result: "pass" | "review" | "fail";
    breakdown: ATSBreakdown;
    disqualifiers: string[];
    screeningNotes: string;
}

interface RuntimeJobListingRequirements {
    requiresSSSC?: boolean | null;
    requiresDriving?: boolean | null;
    requiresNMC?: boolean | null;
    minExperienceYears?: number | null;
    preferredQualifications?: unknown;
    weightOverrides?: unknown;
}

interface ResolvedRoleDefinition {
    requiresSSSC: boolean;
    requiresDriving: boolean;
    requiresNMC: boolean;
    minExperienceYears: number;
    preferredQualifications: string[];
    weightOverrides?: Partial<ScoringWeights>;
}

// ── Screening Thresholds ──

const PASS_THRESHOLD = 60;
const REVIEW_THRESHOLD = 40;

// ── Main Screening Function ──

export function screenApplication(data: {
    role: string;
    rightToWork: boolean;
    rightToWorkType?: string | null;
    pvgMember: boolean;
    pvgWillingToApply: boolean;
    pvgUpdateService: boolean;
    ssscRegistered: boolean;
    ssscWillingToReg: boolean;
    nmcRegistered: boolean;
    qualifications?: string | null; // JSON string
    yearsExperience: number;
    hasDrivingLicense: boolean;
    hasOwnVehicle: boolean;
    availableDays?: string | null; // JSON string
    availableShifts?: string | null; // JSON string
    weeklyHours?: string | null;
    fitForRole: boolean;
    criminalConvictions: boolean;
}, jobListing?: RuntimeJobListingRequirements | null): ATSResult {
    // If jobListing is provided (from DB), use it. Otherwise fall back to legacy ROLE_DEFINITIONS.
    let roleDef: ResolvedRoleDefinition | null = null;
    const legacyRoleDef = getRoleDefinition(data.role);

    if (jobListing) {
        const normalizedPreferredQualifications = normalizePreferredQualifications(jobListing.preferredQualifications);
        roleDef = {
            requiresSSSC: jobListing.requiresSSSC ?? legacyRoleDef?.requiresSSSC ?? false,
            requiresDriving: jobListing.requiresDriving ?? legacyRoleDef?.requiresDriving ?? false,
            requiresNMC: jobListing.requiresNMC ?? legacyRoleDef?.requiresNMC ?? false,
            minExperienceYears: jobListing.minExperienceYears ?? legacyRoleDef?.minExperienceYears ?? 0,
            preferredQualifications: normalizedPreferredQualifications.length > 0
                ? normalizedPreferredQualifications
                : (legacyRoleDef?.preferredQualifications ?? []),
            weightOverrides: parseWeightOverrides(jobListing.weightOverrides),
        };
    } else {
        if (legacyRoleDef) {
            roleDef = {
                requiresSSSC: legacyRoleDef.requiresSSSC,
                requiresDriving: legacyRoleDef.requiresDriving,
                requiresNMC: legacyRoleDef.requiresNMC,
                minExperienceYears: legacyRoleDef.minExperienceYears,
                preferredQualifications: normalizePreferredQualifications(legacyRoleDef.preferredQualifications),
                weightOverrides: legacyRoleDef.weightOverrides,
            };
        }
    }

    const weights = {
        ...DEFAULT_WEIGHTS,
        ...(roleDef?.weightOverrides || {}),
    };

    // Normalise weights to ensure they sum to 100
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    const scale = totalWeight > 0 ? 100 / totalWeight : 1;

    const normWeights: ScoringWeights = {
        pvg: Math.round(weights.pvg * scale),
        sssc: Math.round(weights.sssc * scale),
        qualifications: Math.round(weights.qualifications * scale),
        experience: Math.round(weights.experience * scale),
        availability: Math.round(weights.availability * scale),
        driving: Math.round(weights.driving * scale),
        fitness: Math.round(weights.fitness * scale),
    };

    const disqualifiers: string[] = [];
    const notes: string[] = [];

    // ── 1. Right to Work (MANDATORY – disqualifier) ──
    const rtw = { score: 0, max: 0, note: "" };
    if (!data.rightToWork) {
        disqualifiers.push("No confirmed right to work in the UK");
        rtw.note = "Applicant has not confirmed right to work — mandatory requirement.";
    } else {
        rtw.note = `Right to work confirmed (${data.rightToWorkType || "type not specified"}).`;
        notes.push("Right to work: confirmed.");
    }

    // ── 2. PVG / Disclosure Scotland ──
    const pvg = { score: 0, max: normWeights.pvg, note: "" };
    if (data.pvgMember) {
        pvg.score = normWeights.pvg;
        pvg.note = "PVG Scheme member.";
        if (data.pvgUpdateService) pvg.note += " Update service registered.";
    } else if (data.pvgWillingToApply) {
        pvg.score = Math.round(normWeights.pvg * 0.5);
        pvg.note = "Not a PVG member but willing to apply.";
    } else {
        pvg.score = 0;
        pvg.note = "Not a PVG member and not willing to apply.";
        disqualifiers.push("Not willing to obtain PVG Scheme membership (required for regulated work)");
    }

    // ── 3. SSSC Registration ──
    const sssc = { score: 0, max: normWeights.sssc, note: "" };
    if (roleDef?.requiresSSSC) {
        if (data.ssscRegistered) {
            sssc.score = normWeights.sssc;
            sssc.note = "SSSC registered — meets role requirement.";
        } else if (data.ssscWillingToReg) {
            sssc.score = Math.round(normWeights.sssc * 0.6);
            sssc.note = "Not SSSC registered but willing. Registration required for this role.";
        } else {
            sssc.score = 0;
            sssc.note = "Not SSSC registered and not willing — required for this role.";
            disqualifiers.push("SSSC registration required for this role");
        }
    } else {
        // Not required but still beneficial
        if (data.ssscRegistered) {
            sssc.score = normWeights.sssc;
            sssc.note = "SSSC registered — beneficial though not mandatory for this role.";
        } else if (data.ssscWillingToReg) {
            sssc.score = Math.round(normWeights.sssc * 0.5);
            sssc.note = "Willing to register with SSSC.";
        } else {
            sssc.score = Math.round(normWeights.sssc * 0.3);
            sssc.note = "Not SSSC registered (not required for this role).";
        }
    }

    // ── 4. NMC Check (for nursing roles — MANDATORY) ──
    if (roleDef?.requiresNMC && !data.nmcRegistered) {
        disqualifiers.push("NMC registration required for Complex Care Nurse role");
    }

    // ── 5. Qualifications ──
    const quals = { score: 0, max: normWeights.qualifications, note: "" };
    let parsedQuals: Array<{ name: string; level?: string }> = [];
    if (data.qualifications) {
        try {
            parsedQuals = JSON.parse(data.qualifications);
        } catch {
            parsedQuals = [];
        }
    }

    if (parsedQuals.length > 0 && roleDef) {
        const preferred = normalizePreferredQualifications(roleDef.preferredQualifications).map((q) => q.toLowerCase());
        let matchCount = 0;
        for (const q of parsedQuals) {
            const qName = q.name.toLowerCase();
            if (preferred.some((p) => qName.includes(p.toLowerCase()) || p.toLowerCase().includes(qName))) {
                matchCount++;
            }
        }
        const matchRatio = preferred.length > 0 ? matchCount / preferred.length : 0;
        quals.score = Math.round(normWeights.qualifications * Math.min(matchRatio * 1.5, 1));
        quals.note = `${matchCount}/${preferred.length} preferred qualifications matched. ${parsedQuals.length} total qualifications listed.`;
    } else if (parsedQuals.length > 0) {
        quals.score = Math.round(normWeights.qualifications * 0.5);
        quals.note = `${parsedQuals.length} qualifications listed (role not found for matching).`;
    } else {
        quals.score = 0;
        quals.note = "No qualifications listed.";
    }
    // Bonus for having ANY care qualification
    if (parsedQuals.length > 0 && quals.score < normWeights.qualifications) {
        quals.score = Math.max(quals.score, Math.round(normWeights.qualifications * 0.2));
    }

    // ── 6. Experience ──
    const exp = { score: 0, max: normWeights.experience, note: "" };
    const minYears = roleDef?.minExperienceYears ?? 0;
    if (data.yearsExperience >= minYears + 3) {
        exp.score = normWeights.experience;
        exp.note = `${data.yearsExperience} years experience — exceeds requirement (${minYears}+ years).`;
    } else if (data.yearsExperience >= minYears + 1) {
        exp.score = Math.round(normWeights.experience * 0.8);
        exp.note = `${data.yearsExperience} years experience — above minimum (${minYears}+ years).`;
    } else if (data.yearsExperience >= minYears) {
        exp.score = Math.round(normWeights.experience * 0.6);
        exp.note = `${data.yearsExperience} years experience — meets minimum requirement (${minYears}+).`;
    } else if (data.yearsExperience > 0) {
        exp.score = Math.round(normWeights.experience * 0.3);
        exp.note = `${data.yearsExperience} years experience — below recommended ${minYears}+ years.`;
    } else {
        exp.score = 0;
        exp.note = `No care experience — role recommends ${minYears}+ years.`;
        if (minYears >= 2) {
            disqualifiers.push(`Role requires minimum ${minYears} years experience`);
        }
    }

    // ── 7. Availability ──
    const avail = { score: 0, max: normWeights.availability, note: "" };
    let parsedDays: string[] = [];
    let parsedShifts: string[] = [];
    try {
        if (data.availableDays) parsedDays = JSON.parse(data.availableDays);
        if (data.availableShifts) parsedShifts = JSON.parse(data.availableShifts);
    } catch {
        /* ignore parsing errors */
    }

    let availScore = 0;
    // More days = better
    if (parsedDays.length >= 5) availScore += 0.5;
    else if (parsedDays.length >= 3) availScore += 0.3;
    else if (parsedDays.length >= 1) availScore += 0.1;

    // More shifts = better
    if (parsedShifts.length >= 3) availScore += 0.3;
    else if (parsedShifts.length >= 1) availScore += 0.15;

    // Full time preferred
    if (data.weeklyHours === "full_time") availScore += 0.2;
    else if (data.weeklyHours === "part_time_20") availScore += 0.1;

    avail.score = Math.round(normWeights.availability * Math.min(availScore, 1));
    avail.note = `${parsedDays.length} days, ${parsedShifts.length} shift types available. ${data.weeklyHours || "Hours not specified"}.`;

    // ── 8. Driving & Transport ──
    const driving = { score: 0, max: normWeights.driving, note: "" };
    if (roleDef?.requiresDriving) {
        if (data.hasDrivingLicense && data.hasOwnVehicle) {
            driving.score = normWeights.driving;
            driving.note = "Full driving license and own vehicle — ideal for community care.";
        } else if (data.hasDrivingLicense) {
            driving.score = Math.round(normWeights.driving * 0.6);
            driving.note = "Driving license but no own vehicle.";
        } else {
            driving.score = 0;
            driving.note = "No driving license — driving required for this role.";
        }
    } else {
        // Driving is a bonus but not required
        if (data.hasDrivingLicense) {
            driving.score = normWeights.driving;
            driving.note = "Driving license held (not required for this role).";
        } else {
            driving.score = Math.round(normWeights.driving * 0.5);
            driving.note = "No driving license (not required for this role).";
        }
    }

    // ── 9. Fitness ──
    const fitness = { score: 0, max: normWeights.fitness, note: "" };
    if (data.fitForRole) {
        fitness.score = normWeights.fitness;
        fitness.note = "Confirmed fit to perform role duties.";
    } else {
        fitness.score = 0;
        fitness.note = "Has not confirmed fitness for role duties.";
        disqualifiers.push("Has not declared fitness for role duties");
    }

    // ── Calculate Final Score ──
    const breakdown: ATSBreakdown = {
        rightToWork: rtw,
        pvg,
        sssc,
        qualifications: quals,
        experience: exp,
        availability: avail,
        driving,
        fitness,
    };

    const totalScore = pvg.score + sssc.score + quals.score + exp.score + avail.score + driving.score + fitness.score;

    // Determine result
    let result: "pass" | "review" | "fail";
    if (disqualifiers.length > 0) {
        result = "fail";
    } else if (totalScore >= PASS_THRESHOLD) {
        result = "pass";
    } else if (totalScore >= REVIEW_THRESHOLD) {
        result = "review";
    } else {
        result = "fail";
    }

    // Generate screening notes
    const screeningLines: string[] = [];
    screeningLines.push(`ATS Score: ${totalScore}/100 — Result: ${result.toUpperCase()}`);
    if (disqualifiers.length > 0) {
        screeningLines.push(`\nDisqualifiers (${disqualifiers.length}):`);
        disqualifiers.forEach((d) => screeningLines.push(`  • ${d}`));
    }
    screeningLines.push(`\nBreakdown:`);
    screeningLines.push(`  Right to Work: ${data.rightToWork ? "Confirmed" : "NOT CONFIRMED"}`);
    screeningLines.push(`  PVG: ${pvg.score}/${pvg.max} — ${pvg.note}`);
    screeningLines.push(`  SSSC: ${sssc.score}/${sssc.max} — ${sssc.note}`);
    screeningLines.push(`  Qualifications: ${quals.score}/${quals.max} — ${quals.note}`);
    screeningLines.push(`  Experience: ${exp.score}/${exp.max} — ${exp.note}`);
    screeningLines.push(`  Availability: ${avail.score}/${avail.max} — ${avail.note}`);
    screeningLines.push(`  Driving: ${driving.score}/${driving.max} — ${driving.note}`);
    screeningLines.push(`  Fitness: ${fitness.score}/${fitness.max} — ${fitness.note}`);

    return {
        score: totalScore,
        result,
        breakdown,
        disqualifiers,
        screeningNotes: screeningLines.join("\n"),
    };
}

// ── Qualification Options ──

export const QUALIFICATION_OPTIONS = [
    "SVQ 2 Social Services and Healthcare",
    "SVQ 3 Social Services and Healthcare",
    "SVQ 4 Social Services and Healthcare",
    "HNC Social Services",
    "HND Social Services",
    "PDA Supervision",
    "Nursing Degree (Adult)",
    "Nursing Degree (Mental Health)",
    "NMC Registration",
    "First Aid at Work",
    "Emergency First Aid",
    "Manual Handling / Moving & Handling",
    "Medication Administration",
    "Dementia Champion Training",
    "Promoting Excellence Framework",
    "Positive Behaviour Support (PBS)",
    "CALM Training",
    "Adult Support and Protection",
    "Infection Prevention & Control",
    "Food Hygiene Certificate",
    "Health & Safety",
    "Tracheostomy Care",
    "PEG Feeding",
    "Epilepsy Awareness",
    "Palliative Care",
    "Other (please specify)",
];

export const DAYS_OF_WEEK = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
];

export const SHIFT_TYPES = [
    { value: "morning", label: "Morning (7am–2pm)" },
    { value: "afternoon", label: "Afternoon (2pm–9pm)" },
    { value: "evening", label: "Evening (5pm–10pm)" },
    { value: "night", label: "Night / Waking Night" },
    { value: "sleepover", label: "Sleepover" },
    { value: "weekend", label: "Weekends" },
];

export const WEEKLY_HOURS_OPTIONS = [
    { value: "full_time", label: "Full-time (35+ hours/week)" },
    { value: "part_time_20", label: "Part-time (20–34 hours/week)" },
    { value: "part_time_under_20", label: "Part-time (under 20 hours/week)" },
    { value: "flexible", label: "Flexible / Bank" },
];

export const RIGHT_TO_WORK_TYPES = [
    { value: "uk_citizen", label: "UK / Irish Citizen" },
    { value: "eu_settled", label: "EU Settled Status" },
    { value: "eu_pre_settled", label: "EU Pre-Settled Status" },
    { value: "visa", label: "Valid Work Visa" },
    { value: "other", label: "Other (please specify)" },
];

export const TITLE_OPTIONS = ["Mr", "Mrs", "Ms", "Miss", "Mx", "Dr"];
