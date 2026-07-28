import test from "node:test";
import assert from "node:assert/strict";
import { screenApplication } from "./ats.ts";

const baseInput = {
    role: "Care Assistant",
    rightToWork: true,
    rightToWorkType: "uk_citizen",
    pvgMember: true,
    pvgWillingToApply: false,
    pvgUpdateService: false,
    ssscRegistered: false,
    ssscWillingToReg: true,
    nmcRegistered: false,
    qualifications: JSON.stringify([{ name: "SVQ 2 Social Services and Healthcare" }]),
    yearsExperience: 2,
    hasDrivingLicense: true,
    hasOwnVehicle: true,
    availableDays: JSON.stringify(["monday", "tuesday"]),
    availableShifts: JSON.stringify(["day"]),
    weeklyHours: "full_time",
    fitForRole: true,
    criminalConvictions: false,
};

test("screenApplication handles JSON-string preferred qualifications from DB", () => {
    const jobListing = {
        requiresSSSC: false,
        preferredQualifications: JSON.stringify([
            "SVQ 2 Social Services and Healthcare",
            "First Aid",
        ]),
    };

    const result = screenApplication(baseInput, jobListing);

    assert.equal(typeof result.score, "number");
    assert.ok(["pass", "review", "fail"].includes(result.result));
    assert.ok(result.breakdown.qualifications.score >= 0);
});

test("screenApplication handles comma-separated preferred qualifications", () => {
    const jobListing = {
        requiresSSSC: false,
        preferredQualifications: "SVQ 2 Social Services and Healthcare, First Aid, Manual Handling",
    };

    const result = screenApplication(baseInput, jobListing);

    assert.equal(typeof result.score, "number");
    assert.ok(["pass", "review", "fail"].includes(result.result));
    assert.ok(result.breakdown.qualifications.score >= 0);
});

test("screenApplication handles missing preferred qualifications without crashing", () => {
    const jobListing = {
        requiresSSSC: false,
        preferredQualifications: null,
    };

    const result = screenApplication(baseInput, jobListing);

    assert.equal(typeof result.score, "number");
    assert.ok(result.breakdown.qualifications.score >= 0);
});

test("screenApplication handles invalid JSON preferred qualifications", () => {
    const jobListing = {
        requiresSSSC: false,
        preferredQualifications: "[invalid-json",
    };

    const result = screenApplication(baseInput, jobListing);

    assert.equal(typeof result.score, "number");
    assert.ok(result.breakdown.qualifications.score >= 0);
});

test("screenApplication handles newline-delimited preferred qualifications", () => {
    const jobListing = {
        requiresSSSC: false,
        preferredQualifications: "SVQ 2 Social Services and Healthcare\nFirst Aid\nManual Handling",
    };

    const result = screenApplication(baseInput, jobListing);

    assert.equal(typeof result.score, "number");
    assert.ok(result.breakdown.qualifications.score >= 0);
});
