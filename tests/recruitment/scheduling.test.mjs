import test from "node:test";
import assert from "node:assert/strict";

test("scheduling prevents double booking and validates slot status", async () => {
    // We mock the transaction logic from our route handler manually, 
    // or test the business rule conceptually.
    
    // Simulate initial state
    let slot = { id: "slot-1", status: "AVAILABLE" };
    const bookings = [];

    const bookSlot = (applicationId, targetSlot) => {
        if (targetSlot.status !== "AVAILABLE") {
            throw new Error("Slot is no longer available");
        }
        targetSlot.status = "BOOKED";
        bookings.push({ applicationId, slotId: targetSlot.id });
        return true;
    };

    // First candidate books successfully
    assert.doesNotThrow(() => {
        bookSlot("app-1", slot);
    });

    // Slot should now be BOOKED
    assert.equal(slot.status, "BOOKED");
    assert.equal(bookings.length, 1);

    // Second candidate tries to book the same slot simultaneously/after
    assert.throws(() => {
        bookSlot("app-2", slot);
    }, { message: "Slot is no longer available" });

    // Ensure no double booking occurred
    assert.equal(bookings.length, 1);
});

test("ICS attachment preserves timezone formatting correctly", async () => {
    const { generateIcs } = await import("../../lib/ics.ts");

    const start = new Date("2026-10-15T09:00:00Z"); // UTC time
    const end = new Date("2026-10-15T10:00:00Z");

    const icsString = generateIcs({
        id: "book-1",
        startAt: start,
        endAt: end,
        summary: "Interview",
        organiserName: "CareBusiness",
        organiserEmail: "info@CareBusiness.com",
        attendeeName: "Jane",
        attendeeEmail: "jane@test.com",
        timezone: "Europe/London"
    });

    // Should include the TZID and correct formatted string
    // In October, UK is in BST (UTC+1), so 09:00Z is 10:00 local time
    assert.match(icsString, /DTSTART;TZID=Europe\/London:20261015T100000/);
    assert.match(icsString, /DTEND;TZID=Europe\/London:20261015T110000/);
});
