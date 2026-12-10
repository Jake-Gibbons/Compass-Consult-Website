import { createHmac, timingSafeEqual } from "node:crypto";

export function organisationUrn(value) {
  const id = String(value || "").trim();
  if (!id) return "";
  return id.startsWith("urn:li:organization:") ? id : `urn:li:organization:${id}`;
}

export function verifyLinkedInSignature(rawBody, signature, clientSecret) {
  if (!rawBody || !signature || !clientSecret) return false;
  const expected = createHmac("sha256", clientSecret)
    .update(`hmacsha256=${rawBody}`, "utf8")
    .digest("hex");
  const supplied = String(signature).trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(supplied)) return false;
  const expectedBytes = Buffer.from(expected, "hex");
  const suppliedBytes = Buffer.from(supplied, "hex");
  return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

export function webhookChallengeResponse(challengeCode, clientSecret) {
  if (!challengeCode || !clientSecret) return null;
  return createHmac("sha256", clientSecret).update(String(challengeCode), "utf8").digest("hex");
}

export function buildEditorialInboxItem(notification, orgUrn) {
  if (!notification || notification.action !== "SHARE") return null;
  if (notification.organizationalEntity !== orgUrn) return null;

  const share = notification.decoratedGeneratedActivity?.share
    || notification.decoratedSourcePost
    || {};
  if (share.owner && share.owner !== orgUrn) return null;

  const urn = share.entity || notification.generatedActivity || notification.sourcePost;
  const match = String(urn || "").match(/(\d{8,})$/);
  if (!match) return null;

  const activityId = match[1];
  const receivedAt = Number(notification.lastModifiedAt);
  return {
    id: activityId,
    sourcePostUrn: String(urn),
    sourceUrl: `https://www.linkedin.com/feed/update/${urn}/`,
    notificationId: String(notification.notificationId || ""),
    receivedAt: Number.isFinite(receivedAt) && receivedAt > 0
      ? new Date(receivedAt).toISOString()
      : new Date().toISOString(),
    title: "LinkedIn post awaiting editorial review",
    body: "",
    kind: "news",
    status: "needs-review",
    eventStart: "",
    eventEnd: "",
    allDay: true,
    location: "",
    bookingUrl: "",
    ctaLabel: "",
    image: "",
    imageAlt: "",
    reviewNotes: "Open the original LinkedIn post, classify it as News or Events, add an approved editorial summary, and set status to published when ready. Event dates must be verified before publishing."
  };
}
