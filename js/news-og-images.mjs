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
const seenSources = new Set();

async function loadPreview(card) {
  const source = card.dataset.ogSource;
  if (!source || seenSources.has(source)) return;
  seenSources.add(source);

  const cached = cache[source];
  if (cached?.url && Date.now() - cached.savedAt < CACHE_TTL) {
    applyImage(card, cached.url);
    return;
  }

  try {
    const response = await fetch(`/api/news-og-image?url=${encodeURIComponent(source)}`, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) return;
    const result = await response.json();
    if (!result.image) return;
    cache[source] = { url: result.image, savedAt: Date.now() };
    writeCache(cache);
    applyImage(card, result.image);
  } catch {
    // A missing preview must not affect the news card or page.
  }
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
