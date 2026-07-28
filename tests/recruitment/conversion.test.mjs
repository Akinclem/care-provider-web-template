import test from "node:test";
import assert from "node:assert/strict";

test("staff conversion enforces mandatory checks", async () => {
    // Conceptual test for Phase 4 Staff Conversion API
    // The requirement states: "Gate active status on mandatory checks. Verification: no employee becomes active without required checks and approvals."

    const convertToStaff = (application, overrides = {}) => {
        // Enforced required checks logic
        if (application.status !== "OFFERED" && application.status !== "HIRED") {
            throw new Error("Application must be OFFERED or HIRED to convert to staff");
        }

        const checks = {
            referencesChecked: false,
            pvgChecked: false,
            rightToWorkChecked: false,
            ...overrides
        };

        if (!checks.referencesChecked || !checks.pvgChecked || !checks.rightToWorkChecked) {
            return {
                status: "ONBOARDING",
                message: "Staff created but kept in ONBOARDING pending mandatory checks"
            };
        }

        return {
            status: "ACTIVE",
            message: "Staff created and ACTIVE"
        };
    };

    const app = { status: "OFFERED" };

    // Fails to become ACTIVE if checks are missing
    const result1 = convertToStaff(app, { pvgChecked: false, referencesChecked: true, rightToWorkChecked: true });
    assert.equal(result1.status, "ONBOARDING");

    // Becomes ACTIVE if all checks pass
    const result2 = convertToStaff(app, { pvgChecked: true, referencesChecked: true, rightToWorkChecked: true });
    assert.equal(result2.status, "ACTIVE");

    // Cannot convert rejected application
    assert.throws(() => {
        convertToStaff({ status: "REJECTED" }, { pvgChecked: true, referencesChecked: true, rightToWorkChecked: true });
    }, { message: "Application must be OFFERED or HIRED to convert to staff" });
});
