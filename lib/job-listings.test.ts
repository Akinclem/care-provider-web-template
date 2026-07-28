import test from "node:test";
import assert from "node:assert/strict";
import { getPublicJobListings } from "./job-listings.ts";

test("returns fallback roles when the database lookup is slow", async () => {
    const result = await getPublicJobListings({
        timeoutMs: 10,
        fetcher: () => new Promise((resolve) => setTimeout(() => resolve([{ title: "From DB" } as any]), 50)),
    });

    assert.ok(result.some((job) => job.title === "Care Assistant"));
});

test("returns the database results when they arrive quickly", async () => {
    const result = await getPublicJobListings({
        timeoutMs: 50,
        fetcher: async () => [{
            id: "db-1",
            title: "Senior Carer",
            slug: "senior-carer",
            type: "Full-time",
            location: "Glasgow",
            description: "",
            active: true,
            requiresSSSC: false,
            preferredQualifications: null,
            createdAt: "2024-01-01T00:00:00.000Z",
            updatedAt: "2024-01-01T00:00:00.000Z",
        }],
    });

    assert.equal(result[0].title, "Senior Carer");
});
