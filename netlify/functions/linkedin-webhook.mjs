import { buildEditorialInboxItem, organisationUrn, verifyLinkedInSignature, webhookChallengeResponse } from "../lib/linkedin-webhook.mjs";

const REPOSITORY = "Jake-Gibbons/Compass-Consult-Website";
const DEFAULT_BRANCH = "editorial";
const API_VERSION = "2022-11-28";

function json(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function githubHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": API_VERSION,
    "Content-Type": "application/json"
  };
}

async function queueEditorialItem(item, token, branch) {
  const path = `data/editorial-inbox/${item.id}.json`;
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const url = `https://api.github.com/repos/${REPOSITORY}/contents/${encodedPath}`;
  const headers = githubHeaders(token);
  const existing = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers });
  if (existing.ok) return { queued: false, duplicate: true };
  if (existing.status !== 404) {
    throw new Error(`GitHub lookup failed (${existing.status}).`);
  }

  const response = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: `chore: queue LinkedIn post ${item.id} for editorial review`,
      branch,
      content: Buffer.from(`${JSON.stringify(item, null, 2)}\n`, "utf8").toString("base64")
    })
  });
  if (response.status === 409) return { queued: false, duplicate: true };
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 500);
    throw new Error(`GitHub content write failed (${response.status}): ${detail}`);
  }
  return { queued: true, duplicate: false };
}

export default async (request) => {
  const clientSecret = Netlify.env.get("LINKEDIN_CLIENT_SECRET");
  if (!clientSecret) return json({ error: "LinkedIn webhook is not configured." }, 503);

  const url = new URL(request.url);
  if (request.method === "GET") {
    const challengeCode = url.searchParams.get("challengeCode");
    if (!challengeCode) return json({ error: "Missing challengeCode." }, 400);
    return json({
      challengeCode,
      challengeResponse: webhookChallengeResponse(challengeCode, clientSecret)
    });
  }

  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const rawBody = await request.text();
  const signature = request.headers.get("X-LI-Signature");
  if (!verifyLinkedInSignature(rawBody, signature, clientSecret)) {
    return json({ error: "Invalid LinkedIn signature." }, 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ error: "Invalid JSON payload." }, 400);
  }

  if (payload.type !== "ORGANIZATION_SOCIAL_ACTION_NOTIFICATIONS") {
    return json({ accepted: true, queued: 0, ignored: "unsupported event type" });
  }

  const orgUrn = organisationUrn(Netlify.env.get("LINKEDIN_ORG_ID"));
  const token = Netlify.env.get("EDITORIAL_GITHUB_TOKEN");
  const branch = Netlify.env.get("EDITORIAL_BRANCH") || DEFAULT_BRANCH;
  if (!orgUrn || !token) return json({ error: "Editorial intake is not configured." }, 503);

  let queued = 0;
  let duplicates = 0;
  let ignored = 0;
  for (const notification of payload.notifications || []) {
    const item = buildEditorialInboxItem(notification, orgUrn);
    if (!item) {
      ignored += 1;
      continue;
    }
    const result = await queueEditorialItem(item, token, branch);
    if (result.queued) queued += 1;
    else if (result.duplicate) duplicates += 1;
  }

  return json({ accepted: true, queued, duplicates, ignored });
};

export const config = {
  path: "/linkedin/webhook",
  method: ["GET", "POST"]
};
