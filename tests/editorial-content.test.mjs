import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { editorialInboxEntry, mergeEditorialEntries } from "../scripts/render-news-events.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogue = JSON.parse(readFileSync(path.join(root, "data/news-events.json"), "utf8"));

describe("editorial inbox publication", () => {
  it("keeps pending items out of the public catalogue", () => {
    const merged = mergeEditorialEntries(catalogue, [{
      id: "9999999999999999999",
      title: "Pending post",
      body: "Not yet approved",
      kind: "news",
      status: "needs-review",
      sourceUrl: "https://www.linkedin.com/feed/update/urn:li:share:9999999999999999999/"
    }]);
    expect(merged.entries.some((entry) => entry.id === "editorial-9999999999999999999")).toBe(false);
  });

  it("maps an approved News post into the public catalogue", () => {
    const merged = mergeEditorialEntries(catalogue, [{
      id: "9999999999999999998",
      title: "New company update",
      body: "First paragraph.\n\nSecond paragraph.",
      kind: "news",
      status: "published",
      sourcePostUrn: "urn:li:share:9999999999999999998",
      sourceUrl: "https://www.linkedin.com/feed/update/urn:li:share:9999999999999999998/",
      receivedAt: "2026-12-10T10:00:00.000Z"
    }]);
    const entry = merged.entries.find((item) => item.id === "editorial-9999999999999999998");
    expect(entry.kind).toBe("news");
    expect(entry.paragraphs).toEqual(["First paragraph.", "Second paragraph."]);
    expect(entry.newsList).toBe("latest");
  });

  it("requires a verified start date before an Event can be published", () => {
    expect(() => editorialInboxEntry({
      id: "9999999999999999997",
      title: "Upcoming event",
      body: "Event details",
      kind: "event",
      status: "published"
    })).toThrow(/start date/);
  });

  it("requires an end time for a timed event", () => {
    expect(() => editorialInboxEntry({
      id: "9999999999999999995",
      title: "Timed event",
      body: "Event details",
      kind: "event",
      status: "published",
      eventStart: "2027-02-24T09:30",
      allDay: false
    })).toThrow(/end time/);
  });

  it("requires a complete end timestamp for a timed event", () => {
    expect(() => editorialInboxEntry({
      id: "9999999999999999994",
      title: "Timed event",
      body: "Event details",
      kind: "event",
      status: "published",
      eventStart: "2027-02-24T09:30",
      eventEnd: "2027-02-24",
      allDay: false
    })).toThrow(/end date and time/);
  });

  it("maps an approved event to a London-aware schedule", () => {
    const entry = editorialInboxEntry({
      id: "9999999999999999996",
      title: "Skills conference",
      body: "Conference details",
      kind: "event",
      status: "published",
      eventStart: "2027-02-24",
      eventEnd: "2027-02-24",
      allDay: true
    });
    expect(entry.schedule.precision).toBe("date");
    expect(entry.schedule.start).toBe("2027-02-24");
    expect(entry.schedule.end).toBe("2027-02-24");
  });

  it("ignores a duplicate LinkedIn activity already in the legacy catalogue", () => {
    const existing = catalogue.entries.find((entry) => entry.sources?.some((source) => source.activityId));
    const activityId = existing.sources.find((source) => source.activityId).activityId;
    const merged = mergeEditorialEntries(catalogue, [{
      id: activityId,
      title: "Duplicate",
      body: "Duplicate content",
      kind: "news",
      status: "published",
      sourcePostUrn: `urn:li:activity:${activityId}`,
      sourceUrl: `https://www.linkedin.com/feed/update/urn:li:activity:${activityId}/`
    }]);
    expect(merged.entries.filter((entry) => entry.sources?.some((source) => source.activityId === activityId))).toHaveLength(1);
  });
});
