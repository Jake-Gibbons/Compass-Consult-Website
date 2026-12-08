/* Compass Consult PWA update manager.
 * Offline caching is enabled only when the visitor opts in to Functional preferences.
 */
(() => {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

  const NOTICE_ID = "compass-pwa-update-notice";
  const SERVICE_WORKER_PATHS = new Set(["/sw.js", "/service-worker.js"]);
  const CACHE_PREFIXES = ["compass-static-", "compass-consult-pwa-"];
  let refreshing = false;
  const hadControllerAtStartup = Boolean(navigator.serviceWorker.controller);

  function hasFunctionalConsent() {
    const raw = document.cookie.split(";").map((part) => part.trim())
      .find((part) => part.startsWith("compass_cookie_preferences="));
    if (!raw) return false;
    try {
      return JSON.parse(decodeURIComponent(raw.slice("compass_cookie_preferences=".length))).functional === true;
    } catch {
      return false;
    }
  }

  function showUpdateNotice(registration) {
    if (document.getElementById(NOTICE_ID)) return;
    const notice = document.createElement("section");
    notice.id = NOTICE_ID;
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-live", "polite");
    notice.innerHTML = `
      <div class="compass-pwa-update__copy">
        <strong>Compass Consult update available</strong>
        <span>A newer version is ready to install.</span>
      </div>
      <div class="compass-pwa-update__actions">
        <button type="button" class="compass-pwa-update__later">Later</button>
        <button type="button" class="compass-pwa-update__apply">Update now</button>
      </div>`;
    const style = document.createElement("style");
    style.textContent = `
      #${NOTICE_ID}{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;
        display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;
        padding:16px 18px;background:#1e1b2e;color:#fff;border:1px solid rgba(45,168,180,.65);
        border-radius:14px;box-shadow:0 12px 36px rgba(0,0,0,.24);
        font:500 14px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
      #${NOTICE_ID} .compass-pwa-update__copy{display:grid;gap:3px}
      #${NOTICE_ID} .compass-pwa-update__copy span{color:#d1d5db}
      #${NOTICE_ID} .compass-pwa-update__actions{display:flex;gap:8px;margin-left:auto}
      #${NOTICE_ID} button{border:0;border-radius:8px;padding:9px 13px;font:600 13px system-ui;cursor:pointer}
      #${NOTICE_ID} .compass-pwa-update__later{background:#374151;color:#fff}
      #${NOTICE_ID} .compass-pwa-update__apply{background:#2da8b4;color:#fff}
      #${NOTICE_ID} button:focus-visible{outline:3px solid #fff;outline-offset:3px}
      @media(max-width:520px){#${NOTICE_ID}{align-items:stretch}#${NOTICE_ID} .compass-pwa-update__actions{width:100%}
        #${NOTICE_ID} button{flex:1}}
    `;
    document.head.appendChild(style);
    document.body.appendChild(notice);
    notice.querySelector(".compass-pwa-update__later").addEventListener("click", () => notice.remove());
    notice.querySelector(".compass-pwa-update__apply").addEventListener("click", () => {
      const worker = registration.waiting;
      if (!worker) {
        notice.remove();
        registration.update().catch(() => {});
        return;
      }
      notice.querySelector(".compass-pwa-update__apply").disabled = true;
      notice.querySelector(".compass-pwa-update__apply").textContent = "Updating…";
      worker.postMessage({ type: "SKIP_WAITING" });
    });
  }

  async function disableOfflineStorage() {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map(async (registration) => {
        const workers = [registration.active, registration.waiting, registration.installing].filter(Boolean);
        const belongsToCompass = workers.some((worker) => {
          try { return SERVICE_WORKER_PATHS.has(new URL(worker.scriptURL).pathname); }
          catch { return false; }
        });
        if (!belongsToCompass) return;
        workers.forEach((worker) => worker.postMessage({ type: "DISABLE_CACHING" }));
        await registration.unregister();
      }));
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((key) => CACHE_PREFIXES.some((prefix) => key.startsWith(prefix)))
          .map((key) => caches.delete(key)));
      }
    } catch (error) {
      console.warn("Compass Consult offline storage could not be cleared:", error);
    }
  }

  async function enableOfflineStorage() {
    try {
      const registration = await navigator.serviceWorker.register("/service-worker.js", { scope: "/", updateViaCache: "none" });
      registration.active?.postMessage({ type: "ENABLE_CACHING" });
      if (registration.waiting && navigator.serviceWorker.controller) showUpdateNotice(registration);
      registration.addEventListener("updatefound", () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) showUpdateNotice(registration);
        });
      });
      const checkForUpdate = () => registration.update().catch(() => {});
      window.addEventListener("focus", checkForUpdate, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") checkForUpdate();
      });
    } catch (error) {
      console.warn("Compass Consult PWA update check unavailable:", error);
    }
  }

  function applyFunctionalPreference(enabled) {
    if (enabled) enableOfflineStorage();
    else disableOfflineStorage();
  }

  document.addEventListener("compass:cookie-consent-updated", (event) => {
    applyFunctionalPreference(Boolean(event.detail?.functional));
  });
  applyFunctionalPreference(hasFunctionalConsent());

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadControllerAtStartup || refreshing) return;
    refreshing = true;
    window.location.reload();
  });
})();
