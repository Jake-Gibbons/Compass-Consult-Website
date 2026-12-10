const token = process.env.LINKEDIN_ACCESS_TOKEN;
const appId = process.env.LINKEDIN_APP_ID;
const memberId = process.env.LINKEDIN_MEMBER_ID;
const orgId = process.env.LINKEDIN_ORG_ID;
const webhook = process.env.LINKEDIN_WEBHOOK_URL;
const version = process.env.LINKEDIN_VERSION || "202609";

if (!token || !appId || !memberId || !orgId || !webhook) {
  console.error("Set LINKEDIN_ACCESS_TOKEN, LINKEDIN_APP_ID, LINKEDIN_MEMBER_ID, LINKEDIN_ORG_ID and LINKEDIN_WEBHOOK_URL.");
  process.exit(1);
}
if (!/^https:\/\//i.test(webhook)) {
  console.error("LINKEDIN_WEBHOOK_URL must be HTTPS.");
  process.exit(1);
}

const appUrn = `urn:li:developerApplication:${appId}`;
const memberUrn = `urn:li:person:${memberId}`;
const orgUrn = orgId.startsWith("urn:li:organization:") ? orgId : `urn:li:organization:${orgId}`;
const key = [
  `developerApplication:${encodeURIComponent(appUrn)}`,
  `user:${encodeURIComponent(memberUrn)}`,
  `entity:${encodeURIComponent(orgUrn)}`,
  "eventType:ORGANIZATION_SOCIAL_ACTION_NOTIFICATIONS"
].join(",");
const endpoint = `https://api.linkedin.com/rest/eventSubscriptions/(${key})`;

const response = await fetch(endpoint, {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${token}`,
    "LinkedIn-Version": version,
    "X-Restli-Protocol-Version": "2.0.0",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ webhook })
});

if (!response.ok) {
  const detail = (await response.text()).slice(0, 1000);
  console.error(`LinkedIn subscription failed (${response.status}): ${detail}`);
  process.exit(1);
}
console.log("LinkedIn organisation social-action webhook subscription created or updated.");
console.log(`Webhook: ${webhook}`);
