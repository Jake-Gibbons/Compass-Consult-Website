const CACHE_KEY = "compass-news-og-images-v1";
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // The page still works when storage is unavailable.
  }
}

function applyImage(card, imageUrl) {
  const media = card.querySelector(".story-media");
  if (!media || !imageUrl || media.querySelector("img")) return;

  const image = document.createElement("img");
  image.src = imageUrl;
  image.alt = card.querySelector(".story-title")?.textContent?.trim() || "Article preview";
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("load", () => {
    media.replaceChildren(image);
    media.classList.remove("story-media-fallback");
    media.classList.add("story-media-og");
    media.removeAttribute("aria-hidden");
  }, { once: true });
  image.addEventListener("error", () => image.remove(), { once: true });
}

const cache = readCache();
const cards = [...document.querySelectorAll('.story-card[data-kind="news"][data-og-source]')];
const sourceRequests = new Map();

async function resolvePreview(source) {
  if (!sourceRequests.has(source)) {
    const request = (async () => {
      try {
        const response = await fetch(`/api/news-og-image?url=${encodeURIComponent(source)}`, {
          headers: { Accept: "application/json" }
        });
        if (!response.ok) return null;
        const result = await response.json();
        return result.image || null;
      } catch {
        return null;
      }
    })();
    sourceRequests.set(source, request);
  }
  return sourceRequests.get(source);
}

async function loadPreview(card) {
  const source = card.dataset.ogSource;
  if (!source) return;

  const cached = cache[source];
  if (cached?.url && Date.now() - cached.savedAt < CACHE_TTL) {
    applyImage(card, cached.url);
    return;
  }

  const imageUrl = await resolvePreview(source);
  if (!imageUrl) return;
  cache[source] = { url: imageUrl, savedAt: Date.now() };
  writeCache(cache);
  applyImage(card, imageUrl);
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      loadPreview(entry.target);
    }
  }, { rootMargin: "500px 0px" });
  cards.forEach((card) => observer.observe(card));
} else {
  cards.forEach(loadPreview);
}
