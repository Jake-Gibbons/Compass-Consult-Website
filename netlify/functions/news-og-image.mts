import type { Config } from "@netlify/functions";

const ALLOWED_HOSTS = [
  "linkedin.com",
  "gov.uk",
  "service.gov.uk",
  "myiep.uk",
  "apprenticeships-conference.com",
  "eastmidlands-cca.gov.uk",
  "ersa.org.uk",
  "lgiu.org",
  "expressandstar.com",
  "bbc.co.uk",
  "learningandwork.org.uk",
  "compassconsultes.co.uk",
];

function isAllowed(url: URL) {
  return url.protocol === "https:" &&
    ALLOWED_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
}

function metaContent(html: string, property: string) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const key = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (key !== property) continue;
    const content = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i)?.[1];
    if (content) return content.replace(/&amp;/g, "&").replace(/&#x2F;/gi, "/");
  }
  return "";
}

function extractImage(html: string, pageUrl: string) {
  const value = metaContent(html, "og:image:secure_url") ||
    metaContent(html, "og:image") ||
    metaContent(html, "twitter:image");
  if (!value) return "";
  try {
    const image = new URL(value, pageUrl);
    return image.protocol === "https:" ? image.href : "";
  } catch {
    return "";
  }
}

export default async (request: Request) => {
  if (request.method !== "GET") {
    return Response.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "GET" } });
  }

  const requested = new URL(request.url).searchParams.get("url");
  if (!requested) return Response.json({ error: "Missing URL" }, { status: 400 });

  try {
    let current = new URL(requested);
    if (!isAllowed(current)) return Response.json({ error: "Source host is not allowed" }, { status: 400 });

    let response: Response | undefined;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      response = await fetch(current, {
        redirect: "manual",
        headers: { "User-Agent": "CompassConsultNewsPreview/1.0 (+https://compassconsultes.co.uk)" },
        signal: AbortSignal.timeout(8000),
      });
      if (![301, 302, 303, 307, 308].includes(response.status)) break;
      const location = response.headers.get("location");
      if (!location) break;
      current = new URL(location, current);
      if (!isAllowed(current)) {
        return Response.json({ error: "Redirect host is not allowed" }, { status: 400 });
      }
    }

    if (!response?.ok || !response.headers.get("content-type")?.includes("text/html")) {
      return Response.json({ image: null }, {
        headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
      });
    }

    const html = (await response.text()).slice(0, 1_500_000);
    const image = extractImage(html, current.href);
    return Response.json({ image: image || null }, {
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    });
  } catch (error) {
    console.warn("News Open Graph preview lookup failed:", error);
    return Response.json({ image: null }, {
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    });
  }
};

export const config: Config = {
  path: "/api/news-og-image",
  method: ["GET"],
};
