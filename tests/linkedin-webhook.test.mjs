import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildEditorialInboxItem,
  organisationUrn,
  verifyLinkedInSignature,
  webhookChallengeResponse
} from "../netlify/lib/linkedin-webhook.mjs";

const org = "urn:li:organization:12345";

describe("LinkedIn webhook security", () => {
  it("returns the LinkedIn challenge HMAC", () => {
    const expected = createHmac("sha256", "secret").update("challenge", "utf8").digest("hex");
    expect(webhookChallengeResponse("challenge", "secret")).toBe(expected);
  });

  it("validates the exact raw POST body signature", () => {
    const raw = '{"type":"ORGANIZATION_SOCIAL_ACTION_NOTIFICATIONS"}';
    const signature = createHmac("sha256", "secret").update(`hmacsha256=${raw}`, "utf8").digest("hex");
    expect(verifyLinkedInSignature(raw, signature, "secret")).toBe(true);
    expect(verifyLinkedInSignature(`${raw} `, signature, "secret")).toBe(false);
    expect(verifyLinkedInSignature(raw, "bad", "secret")).toBe(false);
  });

  it("normalises the organisation id", () => {
    expect(organisationUrn("12345")).toBe(org);
    expect(organisationUrn(org)).toBe(org);
  });
});

describe("LinkedIn editorial inbox mapping", () => {
  it("queues a company SHARE as a review item without copying LinkedIn post text", () => {
    const item = buildEditorialInboxItem({
      action: "SHARE",
      organizationalEntity: org,
      generatedActivity: "urn:li:share:1234567890123456789",
      notificationId: 42,
      lastModifiedAt: 1796940000000,
      decoratedGeneratedActivity: {
        share: {
          entity: "urn:li:share:1234567890123456789",
          owner: org,
          text: "Do not copy this text into the website"
        }
      }
    }, org);
    expect(item.id).toBe("1234567890123456789");
    expect(item.sourceUrl).toContain("linkedin.com/feed/update/");
    expect(item.status).toBe("needs-review");
    expect(item.body).toBe("");
    expect(item.title).toContain("awaiting editorial review");
  });

  it("ignores likes, comments and notifications for another organisation", () => {
    expect(buildEditorialInboxItem({ action: "LIKE", organizationalEntity: org }, org)).toBeNull();
    expect(buildEditorialInboxItem({
      action: "SHARE",
      organizationalEntity: "urn:li:organization:999",
      generatedActivity: "urn:li:share:1234567890123456789"
    }, org)).toBeNull();
  });
});
