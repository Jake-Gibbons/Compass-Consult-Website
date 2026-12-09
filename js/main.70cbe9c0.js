function initializeEventPagination(){document.querySelectorAll(".events-collection").forEach(t=>{if(t.closest("[data-events-managed]"))return;const n=Array.from(t.children);if(n.length>3){for(let r=3;r<n.length;r++)n[r].style.display="none";const o=document.createElement("button");o.className="mt-8 mx-auto flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-700 hover:bg-blue-800 transition-colors",o.textContent="Show More";const i=document.createElement("div");i.className="text-center w-full mt-6 mb-12 flex justify-center col-span-full",i.appendChild(o),t.parentNode.insertBefore(i,t.nextSibling),o.addEventListener("click",()=>{for(let r=3;r<n.length;r++)n[r].style.display="";i.style.display="none",typeof window.AOS!="undefined"&&window.AOS.refresh()})}})}document.addEventListener("DOMContentLoaded",()=>{initializeEventPagination(),initializeCookieConsent(),initializeIcons(),initializeYearAndDate(),initializeMobileMenu(),initializeAOSAnimations(),initializeSidebarEnhancements(),initializeStickyTalkButton(),initializeRevealAnimations(),initializeBioReadMore(),initializeInteractiveMotion(),initializeStaggeredCardReveal(),enhanceExternalLinks(),initializeComingSoonSocialLinks(),connectFormLabels(),optimizeImages(),initializeTickerImageFallback(),initializeTicker(),initializeSidebarScrollIndicator(),initializeNewsletterForm(),initializeContactForm()}),window.addEventListener("load",()=>{const e=document.getElementById("clients-ticker");e&&!e._emblaInstance&&initializeTicker()});const COOKIE_CONSENT_NAME="compass_cookie_preferences",COOKIE_CONSENT_MAX_AGE=3600*24*180,NEWSLETTER_SUBSCRIPTION_COOKIE_NAME="compass_newsletter_subscription",NEWSLETTER_SUBSCRIPTION_MAX_AGE=3600*24*365;function initializeCookieConsent(){
  ensureCookieConsentStyles();
  const ui=createCookieConsentUi();
  if(!ui)return;
  let preferences=readStoredCookieConsent();
  let returnFocus=null;
  const syncForm=value=>{
    const current=normalizeCookieConsent(value);
    ui.form.elements.functional.checked=current.functional;
    ui.form.elements.analytics.checked=current.analytics;
    ui.form.elements.marketing.checked=current.marketing;
  };
  const closePanel=()=>{
    ui.overlay.hidden=true;
    document.body.classList.remove("cc-cookie-lock");
    if(returnFocus&&returnFocus.isConnected&&!returnFocus.closest("[hidden]")&&typeof returnFocus.focus==="function")returnFocus.focus();
    else if(!ui.trigger.hidden)ui.trigger.focus();
    returnFocus=null;
  };
  const openPanel=()=>{
    returnFocus=document.activeElement;
    syncForm(preferences||buildCookieConsent());
    ui.overlay.hidden=false;
    document.body.classList.add("cc-cookie-lock");
    window.requestAnimationFrame(()=>{
      const first=ui.panel.querySelector('input:not([disabled]),button:not([disabled])');
      if(first)first.focus();
    });
  };
  const save=value=>{
    preferences=saveCookieConsent(value);
    syncForm(preferences);
    ui.banner.hidden=true;
    ui.trigger.hidden=false;
    closePanel();
    applyCookieConsent(preferences,true);
  };
  const readForm=()=>{
    const data=new FormData(ui.form);
    return buildCookieConsent({
      functional:data.get("functional")==="on",
      analytics:data.get("analytics")==="on",
      marketing:data.get("marketing")==="on"
    });
  };
  ui.bannerManageButton.addEventListener("click",openPanel);
  ui.trigger.addEventListener("click",openPanel);
  ui.overlay.addEventListener("click",event=>{
    if(event.target===ui.overlay||event.target.hasAttribute("data-cc-close"))closePanel();
  });
  document.addEventListener("keydown",event=>{
    if(ui.overlay.hidden)return;
    if(event.key==="Escape"){event.preventDefault();closePanel();return;}
    if(event.key!=="Tab")return;
    const focusable=Array.from(ui.panel.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')).filter(el=>!el.hidden);
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
  ui.acceptButtons.forEach(button=>button.addEventListener("click",()=>save({functional:true,analytics:true,marketing:true})));
  ui.rejectButtons.forEach(button=>button.addEventListener("click",()=>save({functional:false,analytics:false,marketing:false})));
  ui.saveButton.addEventListener("click",()=>save(readForm()));
  bindCookiePreferenceTriggers(openPanel);
  syncForm(preferences||buildCookieConsent());
  ui.banner.hidden=!!preferences;
  ui.trigger.hidden=!preferences;
  applyCookieConsent(preferences||buildCookieConsent());
  window.CompassConsultCookieConsent={
    getPreferences:()=>readStoredCookieConsent()||buildCookieConsent(),
    hasConsent:hasCookieConsent,
    openPreferences:openPanel,
    savePreferences:value=>save(value)
  };
}function ensureCookieConsentStyles(){
  if(document.getElementById("cc-cookie-styles"))return;
  const style=document.createElement("style");
  style.id="cc-cookie-styles";
  style.textContent=`
    .cc-cookie-lock{overflow:hidden}
    .cc-cookie-banner,.cc-cookie-trigger,.cc-cookie-overlay{font-family:inherit}
    .cc-cookie-banner[hidden],.cc-cookie-trigger[hidden],.cc-cookie-overlay[hidden]{display:none}
    .cc-cookie-banner{
      position:fixed;z-index:90;left:50%;bottom:1.25rem;transform:translateX(-50%);
      display:flex;align-items:center;justify-content:space-between;gap:1.5rem;
      width:calc(100% - 2rem);max-width:72rem;padding:1.25rem 1.5rem;
      border:1px solid #d9dce5;border-radius:.75rem;background:#fff;color:#202334;
      box-shadow:0 12px 40px rgba(20,25,45,.18);
    }
    .cc-cookie-banner-copy{min-width:0;flex:1 1 24rem}
    .cc-cookie-banner-title{margin:0 0 .35rem;color:#24203b;font-size:1.05rem;font-weight:700;line-height:1.3}
    .cc-cookie-text{margin:0;color:#4b5563;font-size:.92rem;line-height:1.55}
    .cc-cookie-inline-title{font-weight:700;color:#24203b}
    .cc-cookie-link{color:#483086;text-decoration:underline;text-underline-offset:.16em}
    .cc-cookie-actions,.cc-cookie-panel-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.65rem}
    .cc-cookie-actions{flex:0 1 auto;justify-content:flex-end}
    .cc-cookie-button{
      appearance:none;min-height:2.75rem;padding:.65rem 1rem;border:1px solid #483086;border-radius:.45rem;
      background:#fff;color:#39266f;font:inherit;font-size:.9rem;font-weight:650;line-height:1.2;
      cursor:pointer;transition:background-color .15s ease,border-color .15s ease,box-shadow .15s ease;
    }
    .cc-cookie-button:hover{background:#f4f1fa}
    .cc-cookie-button:focus-visible,.cc-cookie-trigger:focus-visible,.cc-cookie-close:focus-visible,.cc-cookie-option input:focus-visible{
      outline:3px solid #2da8b4;outline-offset:3px
    }
    .cc-cookie-button-primary{background:#483086;color:#fff}
    .cc-cookie-button-primary:hover{background:#38246f}
    .cc-cookie-button-secondary{background:#483086;color:#fff}.cc-cookie-button-secondary:hover{background:#38246f}
    .cc-cookie-button-ghost{background:#fff;color:#39266f;border-color:#77718b}
    .cc-cookie-trigger{display:inline-flex;align-items:center;padding:0;border:0;border-radius:0;background:transparent;color:#9ca3af;box-shadow:none;font:inherit;font-size:inherit;font-weight:400;text-align:left;text-decoration:none;cursor:pointer}
    .cc-cookie-trigger:hover{color:#fff;text-decoration:underline;text-underline-offset:.2em}
    .cookie-settings-footer-item{margin-top:1rem}
    .cc-cookie-overlay{position:fixed;inset:0;z-index:95;display:grid;place-items:center;padding:1rem;background:rgba(17,24,39,.58)}
    .cc-cookie-panel{
      width:min(100%,42rem);max-height:calc(100dvh - 2rem);overflow:auto;
      padding:1.5rem;background:#fff;color:#202334;border:1px solid #e5e7eb;border-radius:.75rem;
      box-shadow:0 24px 70px rgba(0,0,0,.28)
    }
    .cc-cookie-panel-header{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;margin-bottom:1.25rem}
    .cc-cookie-eyebrow{display:block;margin:0 0 .4rem;color:#483086;font-size:.75rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase}
    .cc-cookie-panel-title{margin:0;color:#24203b;font-size:1.45rem;line-height:1.25}
    .cc-cookie-panel-text{margin:.65rem 0 0;color:#4b5563;font-size:.94rem;line-height:1.6}
    .cc-cookie-close{flex:none;display:grid;place-items:center;width:2.5rem;height:2.5rem;border:1px solid #e5e7eb;border-radius:.4rem;background:#fff;color:#4b5563;font-size:1.4rem;line-height:1;cursor:pointer}
    .cc-cookie-options{display:grid;gap:.75rem;margin:1.25rem 0}
    .cc-cookie-option{display:grid;grid-template-columns:auto 1fr;gap:.85rem;align-items:start;padding:1rem;border:1px solid #e1e4eb;border-radius:.5rem;background:#fff}
    .cc-cookie-option input{width:1.15rem;height:1.15rem;margin:.2rem 0 0;accent-color:#483086}
    .cc-cookie-option strong{display:block;margin:0 0 .25rem;color:#24203b;font-size:.96rem}
    .cc-cookie-option p{margin:0;color:#4b5563;font-size:.9rem;line-height:1.5}
    .cc-cookie-option small{display:block;margin-top:.4rem;color:#667085;font-size:.8rem}
    .cc-cookie-panel-actions{justify-content:flex-end;padding-top:.25rem}
    @media(max-width:800px){
      .cc-cookie-banner{left:1rem;right:1rem;bottom:1rem;transform:none;width:auto;display:block;padding:1rem}
      .cc-cookie-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-top:.9rem;gap:.5rem}
      .cc-cookie-button{min-width:0;padding:.65rem .5rem;font-size:.82rem}
    }
    @media(max-width:420px){
      .cc-cookie-actions{grid-template-columns:1fr}
      .cc-cookie-actions .cc-cookie-button{width:100%}
      .cc-cookie-panel{padding:1rem}
      .cc-cookie-panel-actions{display:grid;grid-template-columns:1fr}
      .cc-cookie-panel-actions .cc-cookie-button{width:100%}
    }
    @media(prefers-reduced-motion:reduce){.cc-cookie-button{transition:none}}
  `;
  document.head.appendChild(style);
}function createCookieConsentUi(){
  const existing=document.getElementById("cc-cookie-banner");
  if(existing){
    const overlay=document.getElementById("cc-cookie-overlay");
    return{
      banner:existing,
      bannerManageButton:document.getElementById("cc-cookie-banner-manage"),
      trigger:document.getElementById("cc-cookie-trigger"),
      overlay,
      panel:overlay.querySelector(".cc-cookie-panel"),
      form:document.getElementById("cc-cookie-form"),
      saveButton:document.getElementById("cc-cookie-save"),
      acceptButtons:Array.from(document.querySelectorAll("[data-cc-accept]")),
      rejectButtons:Array.from(document.querySelectorAll("[data-cc-reject]"))
    };
  }
  const wrapper=document.createElement("div");
  wrapper.innerHTML=[
    '<section id="cc-cookie-banner" class="cc-cookie-banner" aria-label="Cookie notice" role="region">',
    '  <div class="cc-cookie-banner-copy">',
    '    <h2 class="cc-cookie-banner-title">Your privacy matters</h2>',
    '    <p class="cc-cookie-text">We use essential cookies to make this website work. With your permission, we would also like to use optional cookies for analytics, functionality and marketing. You can change your choice at any time. <a href="/pages/cookies.html" class="cc-cookie-link">Read our Cookie Policy</a>.</p>',
    '  </div>',
    '  <div class="cc-cookie-actions">',
    '    <button type="button" data-cc-reject class="cc-cookie-button cc-cookie-button-secondary">Reject all</button>',
    '    <button type="button" id="cc-cookie-banner-manage" class="cc-cookie-button cc-cookie-button-ghost">Customise</button>',
    '    <button type="button" data-cc-accept class="cc-cookie-button cc-cookie-button-primary">Accept all</button>',
    '  </div>',
    '</section>',
    '<button type="button" id="cc-cookie-trigger" class="cc-cookie-trigger">Cookie settings</button>',
    '<div id="cc-cookie-overlay" class="cc-cookie-overlay" hidden>',
    '  <div class="cc-cookie-panel" role="dialog" aria-modal="true" aria-labelledby="cc-cookie-panel-title" aria-describedby="cc-cookie-panel-description" tabindex="-1">',
    '    <div class="cc-cookie-panel-header">',
    '      <div>',
    '        <span class="cc-cookie-eyebrow">Privacy preferences</span>',
    '        <h2 id="cc-cookie-panel-title" class="cc-cookie-panel-title">Manage cookie preferences</h2>',
    '        <p id="cc-cookie-panel-description" class="cc-cookie-panel-text">Choose which optional cookies you allow. Essential cookies are always on because they are needed for the website to work.</p>',
    '      </div>',
    '      <button type="button" class="cc-cookie-close" aria-label="Close cookie settings" data-cc-close>&times;</button>',
    '    </div>',
    '    <form id="cc-cookie-form">',
    '      <div class="cc-cookie-options">',
    '        <label class="cc-cookie-option">',
    '          <input type="checkbox" checked disabled>',
    '          <span><strong>Strictly necessary</strong><p>Required for core website functions, security and remembering your cookie choice. A separate service cookie is created only if you submit the newsletter form, so this device can remember your subscription and offer an unsubscribe control.</p><small>Always active</small></span>',
    '        </label>',
    '        <label class="cc-cookie-option">',
    '          <input type="checkbox" name="functional">',
    '          <span><strong>Functional</strong><p>Remembers your resource-library search, filter, view and sort preferences and enables offline site caching. These features are stored only if you enable Functional preferences.</p><small>Optional</small></span>',
    '        </label>',
    '        <label class="cc-cookie-option">',
    '          <input type="checkbox" name="analytics">',
    '          <span><strong>Analytics and performance</strong><p>Would help us understand how visitors use the website so we can improve it. Analytics cookies are not currently set by default.</p><small>Optional</small></span>',
    '        </label>',
    '        <label class="cc-cookie-option">',
    '          <input type="checkbox" name="marketing">',
    '          <span><strong>Marketing</strong><p>Would support campaign measurement or relevant third-party content. Marketing cookies are not currently set by default.</p><small>Optional</small></span>',
    '        </label>',
    '      </div>',
    '    </form>',
    '    <div class="cc-cookie-panel-actions">',
    '      <button type="button" data-cc-reject class="cc-cookie-button cc-cookie-button-secondary">Reject all</button>',
    '      <button type="button" id="cc-cookie-save" class="cc-cookie-button cc-cookie-button-ghost">Save my choices</button>',
    '      <button type="button" data-cc-accept class="cc-cookie-button cc-cookie-button-primary">Accept all</button>',
    '    </div>',
    '  </div>',
    '</div>'
  ].join("");
  document.body.appendChild(wrapper);
  const cookiePolicyLink=document.querySelector('footer a[href="/pages/cookies.html"]');
  if(cookiePolicyLink){
    const settingsItem=document.createElement("li");
    settingsItem.className="cookie-settings-footer-item";
    const trigger=wrapper.querySelector("#cc-cookie-trigger");
    trigger.classList.add("cc-cookie-trigger--footer");
    settingsItem.appendChild(trigger);
    cookiePolicyLink.closest("li").insertAdjacentElement("afterend",settingsItem);
  }
  const overlay=document.getElementById("cc-cookie-overlay");
  return{
    banner:document.getElementById("cc-cookie-banner"),
    bannerManageButton:document.getElementById("cc-cookie-banner-manage"),
    trigger:document.getElementById("cc-cookie-trigger"),
    overlay,
    panel:overlay.querySelector(".cc-cookie-panel"),
    form:document.getElementById("cc-cookie-form"),
    saveButton:document.getElementById("cc-cookie-save"),
    acceptButtons:Array.from(document.querySelectorAll("[data-cc-accept]")),
    rejectButtons:Array.from(document.querySelectorAll("[data-cc-reject]"))
  };
}function applyCookieConsent(e,t=!1){const n=normalizeCookieConsent(e);document.documentElement.dataset.cookieFunctional=String(n.functional),document.documentElement.dataset.cookieAnalytics=String(n.analytics),document.documentElement.dataset.cookieMarketing=String(n.marketing),activateDeferredCookieAssets(n),t&&document.dispatchEvent(new CustomEvent("compass:cookie-consent-updated",{detail:n}))}function activateDeferredCookieAssets(e){document.querySelectorAll("[data-cookie-category]").forEach(t=>{const n=t.getAttribute("data-cookie-category"),o=n==="essential"||!!e[n];if(t.tagName==="SCRIPT"){const i=t;if(!o){if(i.dataset.cookieActivated==="true"){const a=i.nextElementSibling;if(a&&a.dataset.ccActivatedCategory===n){window.dispatchEvent(new CustomEvent("compass:cookie-category-revoked",{detail:{category:n}}));a.remove()}delete i.dataset.cookieActivated}return}if(i.dataset.cookieActivated==="true"||i.type!=="text/plain")return;const r=document.createElement("script");Array.from(i.attributes).forEach(a=>{a.name==="type"||a.name.startsWith("data-cookie-")||r.setAttribute(a.name,a.value)}),r.dataset.ccActivatedCategory=n,i.dataset.cookieSrc?r.src=i.dataset.cookieSrc:r.textContent=i.textContent,i.dataset.cookieActivated="true",i.parentNode.insertBefore(r,i.nextSibling);return}if(t.tagName==="IFRAME"){const i=t;if(o){i.dataset.cookieSrc&&i.getAttribute("src")!==i.dataset.cookieSrc&&i.setAttribute("src",i.dataset.cookieSrc)}else if(i.dataset.cookieSrc){i.removeAttribute("src");i.removeAttribute("srcdoc")}}})}function bindCookiePreferenceTriggers(e){document.querySelectorAll("[data-cookie-preferences]").forEach(t=>{t.dataset.cookiePreferencesBound!=="true"&&(t.dataset.cookiePreferencesBound="true",t.addEventListener("click",n=>{n.preventDefault(),e()}))})}function readStoredCookieConsent(){const e=readCookie(COOKIE_CONSENT_NAME);if(!e)return null;try{return normalizeCookieConsent(JSON.parse(e))}catch(t){return null}}function saveCookieConsent(e){const t=normalizeCookieConsent(e);return writeCookie(COOKIE_CONSENT_NAME,JSON.stringify(t),{maxAge:COOKIE_CONSENT_MAX_AGE}),t}function hasCookieConsent(e){if(e==="essential")return!0;const t=readStoredCookieConsent();return!!(t&&t[e])}function buildCookieConsent(e={}){return normalizeCookieConsent(e)}function normalizeCookieConsent(e={}){return{essential:!0,functional:!!e.functional,analytics:!!e.analytics,marketing:!!e.marketing,updatedAt:typeof e.updatedAt=="string"?e.updatedAt:new Date().toISOString()}}function readCookie(e){const t=`${e}=`,n=document.cookie.split(";").map(o=>o.trim()).find(o=>o.startsWith(t));return n?decodeURIComponent(n.slice(t.length)):""}function writeCookie(e,t,n={}){let o=`${e}=${encodeURIComponent(t)}; path=/; SameSite=Lax`;typeof n.maxAge=="number"&&(o+=`; max-age=${n.maxAge}`),window.location.protocol==="https:"&&(o+="; Secure"),document.cookie=o}function deleteCookie(e){document.cookie=`${e}=; path=/; max-age=0; SameSite=Lax`}function readStoredNewsletterSubscription(){const e=readCookie(NEWSLETTER_SUBSCRIPTION_COOKIE_NAME);if(!e)return null;try{return normalizeNewsletterSubscription(JSON.parse(e))}catch(t){return null}}function saveStoredNewsletterSubscription(e){const t=normalizeNewsletterSubscription(e);return t?(writeCookie(NEWSLETTER_SUBSCRIPTION_COOKIE_NAME,JSON.stringify(t),{maxAge:NEWSLETTER_SUBSCRIPTION_MAX_AGE}),t):null}function clearStoredNewsletterSubscription(){deleteCookie(NEWSLETTER_SUBSCRIPTION_COOKIE_NAME)}function normalizeNewsletterSubscription(e={}){const t=typeof e.id=="string"?e.id.trim():"",n=typeof e.email=="string"?e.email.trim().toLowerCase():"",o=typeof e.subscribedAt=="string"?e.subscribedAt:new Date().toISOString();return!t&&!n?null:{...t?{id:t}:{},...n?{email:n}:{},subscribedAt:o}}function canonicalizePath(e){return!e||e==="/"?"/index.html":e}function initializeButtonIcons(){document.querySelectorAll("button").forEach(e=>{if(e.dataset.iconEnhanced==="true"||e.classList.contains("calendar-nav-button")||e.querySelector("svg, i[data-lucide]"))return;const t=e.textContent.trim();if(!t)return;const n=getButtonIconName(e,t),o=document.createElement("span");for(o.className="button-label";e.firstChild;)o.appendChild(e.firstChild);const i=document.createElement("i");i.setAttribute("data-lucide",n),i.setAttribute("aria-hidden","true"),i.className="button-auto-icon w-4 h-4 shrink-0",e.classList.add("button-with-icon"),e.append(o,i),e.dataset.iconEnhanced="true"})}function getButtonIconName(e,t){const n=`${t} ${e.getAttribute("aria-label")||""}`.toLowerCase();return n.includes("subscribe")||n.includes("email")||n.includes("mail")||n.includes("send")||n.includes("message")||n.includes("contact")?"mail":n.includes("call")||n.includes("phone")?"phone":n.includes("location")||n.includes("address")||n.includes("map")||n.includes("directions")?"map-pin":n.includes("download")?"download":n.includes("sort")||n.includes("order")?"arrow-up-down":n.includes("calendar")?"calendar":"arrow-right"}function initializeComingSoonSocialLinks(){const e='<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path></svg>';document.querySelectorAll("footer .flex.space-x-4").forEach(n=>{if(n.querySelectorAll('a[href="#"]').forEach(i=>{i.remove()}),n.querySelector('a[href^="mailto:"]'))return;const o=document.createElement("a");o.href="mailto:enquiries@compassconsultes.co.uk",o.setAttribute("aria-label","Email Compass Consult"),o.setAttribute("title","Email Compass Consult"),o.className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-compass-teal hover:text-white transition-all hover:-translate-y-1",o.innerHTML=e,n.appendChild(o)})}function initializeAOSAnimations(){!window.AOS||typeof window.AOS.init!="function"||(window.AOS.init({duration:650,easing:"ease-out-cubic",once:!0,offset:24}),window.addEventListener("load",()=>{typeof window.AOS.refreshHard=="function"&&window.AOS.refreshHard()}))}function initializeSidebarEnhancements(){const e=document.querySelectorAll("aside.hidden.lg\\:flex");if(!e.length)return;const t=window.matchMedia("(min-width: 1024px)");e.forEach(n=>{const o=n.querySelector('a[href="/pages/contact.html"]');if(!o)return;n.classList.add("sidebar-standard"),n.classList.remove("p-8","justify-between");const i=Array.from(n.children).filter(u=>u.tagName&&u.tagName.toLowerCase()==="div"),r=o.closest("div"),a=i.find(u=>u!==r),c=a||n;a&&a.parentElement===n&&a.classList.add("sidebar-main"),r&&r.parentElement===n&&r.classList.add("sidebar-cta");const s=o.querySelector('i[data-lucide="arrow-right"]');s&&s.classList.add("transition-transform");let l=n.querySelector(".sidebar-scroll-hint");l||(l=document.createElement("p"),l.className="sidebar-scroll-hint",l.innerHTML='<svg aria-hidden="true" focusable="false" class="sidebar-scroll-hint-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg><span>Scroll for more</span>',r&&r.parentElement===n?n.insertBefore(l,r):n.appendChild(l));const d=()=>{const u=c.scrollHeight>c.clientHeight+8,m=u?c.scrollTop+c.clientHeight>=c.scrollHeight-12:!0,f=t.matches&&u&&!m;l.classList.toggle("is-visible",f)};c.addEventListener("scroll",d,{passive:!0}),window.addEventListener("resize",d),typeof t.addEventListener=="function"?t.addEventListener("change",d):typeof t.addListener=="function"&&t.addListener(d),d()})}function initializeStickyTalkButton(){if(document.querySelector(".sticky-talk-button"))return;const t=window.location.pathname.toLowerCase();if(t.endsWith("/contact.html")||t==="/contact.html")return;const o=t.endsWith("/index.html")||t==="/"||t==="/index.html",i=document.createElement("a");if(i.href="/pages/contact.html",i.className=`sticky-talk-button${o?" is-hidden":""}`,i.setAttribute("aria-label","Talk to Compass Consult"),i.setAttribute("title","Talk to us"),i.innerHTML=['<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">','<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill="currentColor"></path>',"</svg>","<span>Talk to Us</span>"].join(""),document.body.appendChild(i),o){const a=()=>{const c=window.scrollY>24;i.classList.toggle("is-hidden",!c)};a(),window.addEventListener("scroll",a,{passive:!0})}const r=document.querySelector("footer");r&&new IntersectionObserver(([c])=>{i.classList.toggle("is-lifted",c.isIntersecting),i.classList.toggle("is-footer-hidden",c.isIntersecting)},{threshold:.05}).observe(r)}function initializeIcons(){window.lucide&&typeof window.lucide.createIcons=="function"&&window.lucide.createIcons()}function initializeYearAndDate(){const e=new Date().getFullYear();document.querySelectorAll(".year-span").forEach(o=>{o.textContent=String(e)});const t=document.getElementById("year");t&&(t.textContent=String(e));const n=document.getElementById("date");n&&!n.textContent.trim()&&(n.textContent=new Date().toLocaleDateString())}function initializeMobileMenu(){const e=document.getElementById("mobile-menu-btn"),t=document.getElementById("mobile-menu");if(!e||!t)return;t.id||(t.id="mobile-menu"),e.getAttribute("type")||e.setAttribute("type","button"),e.getAttribute("aria-label")||e.setAttribute("aria-label","Toggle mobile menu"),e.setAttribute("aria-controls",t.id),e.setAttribute("aria-expanded","false"),t.classList.remove("hidden"),t.hidden=!1;const n=()=>{e.querySelector(".hamburger-icon")||(e.innerHTML=['<span class="hamburger-icon" aria-hidden="true">','<span class="bar"></span>','<span class="bar"></span>','<span class="bar"></span>',"</span>"].join(""))},o=r=>{t.classList.toggle("menu-open",r),e.setAttribute("aria-expanded",String(r)),e.setAttribute("aria-label",r?"Close mobile menu":"Open mobile menu"),e.classList.toggle("menu-open-state",r),document.body.classList.toggle("menu-open",r)};n(),o(!1);const i=()=>{const r=t.classList.contains("menu-open");o(!r)};e.addEventListener("click",i),t.querySelectorAll("a").forEach(r=>{r.addEventListener("click",()=>o(!1))}),document.addEventListener("keydown",r=>{r.key==="Escape"&&o(!1)}),document.addEventListener("click",r=>{t.classList.contains("menu-open")&&!t.contains(r.target)&&!e.contains(r.target)&&o(!1)}),window.addEventListener("resize",()=>{window.innerWidth>=1024&&o(!1)})}function initializeRevealAnimations(){const e=document.querySelectorAll(".reveal");if(!e.length)return;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){e.forEach(o=>o.classList.add("active"));return}if(!("IntersectionObserver"in window)){e.forEach(o=>o.classList.add("active"));return}const n=new IntersectionObserver(o=>{o.forEach(i=>{i.isIntersecting&&(i.target.classList.add("active"),n.unobserve(i.target))})},{threshold:.1});e.forEach(o=>n.observe(o))}function initializeBioReadMore(){document.querySelectorAll('[id$="-bio"]').forEach(t=>{const n=t.id.replace("-bio",""),o=document.getElementById(`${n}-read-more-btn`),i=document.getElementById(`${n}-bio-full`),r=document.getElementById(`${n}-bio-summary`);if(!o||!i||!r)return;o.setAttribute("aria-controls",`${n}-bio-full`);const a=i.classList.contains("show");o.setAttribute("aria-expanded",String(a)),i.setAttribute("aria-hidden",String(!a)),i.style.overflow="hidden",i.style.maxHeight=a?`${i.scrollHeight}px`:"0px",r.hidden=a,o.classList.add("interactive-anim","interactive-anim--text");const c=()=>{i.classList.contains("show")&&(i.style.maxHeight=`${i.scrollHeight}px`)};window.addEventListener("resize",debounce(c,120)),o.addEventListener("click",()=>{const s=i.classList.toggle("show");i.style.maxHeight=s?`${i.scrollHeight}px`:"0px",i.setAttribute("aria-hidden",String(!s)),r.hidden=s,o.textContent=s?"Read Less":"Read More",o.setAttribute("aria-expanded",String(s))})})}function initializeInteractiveMotion(){document.querySelectorAll(["a[href]","button",'[role="button"]','input[type="submit"]','input[type="button"]',".event-card-toggle",'[id$="-read-more-btn"]'].join(",")).forEach(t=>{if(t.classList.contains("interactive-anim"))return;t.classList.add("interactive-anim");const n=getMotionTone(t);t.classList.add(`interactive-tone-${n}`),t.matches('button, input[type="submit"], input[type="button"], a[class*="btn"], a.rounded-full')?t.classList.add("interactive-anim--button"):t.matches("#mobile-menu a, .nav-link")?t.classList.add("interactive-anim--menu"):t.matches("a[href]")&&t.classList.add("interactive-anim--link"),t.matches('[id$="-read-more-btn"], .event-card-toggle')&&t.classList.add("interactive-anim--text"),t.addEventListener("pointerdown",()=>{t.classList.add("is-pressed")});const o=()=>t.classList.remove("is-pressed");t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("pointerleave",o),t.addEventListener("blur",o)}),document.querySelectorAll(".event-card").forEach(t=>{t.classList.add("interactive-card"),t.classList.add(`motion-tone-${getMotionTone(t)}`)}),document.querySelectorAll("input, select, textarea").forEach(t=>{t.classList.add("interactive-form-control")})}function initializeStaggeredCardReveal(){const e=[".event-card","section .rounded-2xl","section article.rounded-xl","section .shadow-md",".interactive-card"].join(","),t=Array.from(new Set(Array.from(document.querySelectorAll(e))));if(!t.length)return;const n=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(t.forEach(i=>{i.classList.add("motion-enter");const r=getMotionTone(i);i.classList.add(`motion-tone-${r}`);const a=i.closest("section"),c=a?Array.from(a.querySelectorAll(e)):t,s=Math.max(0,c.indexOf(i)),l=r==="dramatic"?1.2:r==="restrained"?.85:1,d=Math.round(Math.min(s,7)*65*l);i.style.setProperty("--motion-enter-delay",`${d}ms`)}),n||!("IntersectionObserver"in window)){t.forEach(i=>i.classList.add("is-in-view"));return}const o=new IntersectionObserver(i=>{i.forEach(r=>{r.isIntersecting&&(r.target.classList.add("is-in-view"),o.unobserve(r.target))})},{threshold:.16,rootMargin:"0px 0px -6% 0px"});t.forEach(i=>o.observe(i))}function getMotionTone(e){const t=e.closest("section, header, footer, nav, aside, main");if(!t)return"balanced";const n=t.tagName.toLowerCase(),o=(t.className||"").toLowerCase();return n==="footer"||n==="nav"||n==="aside"?"restrained":o.includes("bg-compass-dark")||o.includes("hero")||o.includes("gradient")||o.includes("animate-blob")?"dramatic":"balanced"}function enhanceExternalLinks(){document.querySelectorAll('a[target="_blank"]').forEach(n=>{const o=new Set((n.getAttribute("rel")||"").split(/\s+/).filter(Boolean));if(o.add("noopener"),o.add("noreferrer"),n.setAttribute("rel",Array.from(o).join(" ")),!n.getAttribute("aria-label")&&!n.textContent.trim()){const i=n.getAttribute("href")||"";let r="External link";i.startsWith("mailto:")?r="Email link":new URL(i).hostname==="linkedin.com"||new URL(i).hostname.endsWith(".linkedin.com")?r="LinkedIn profile":(new URL(i).hostname==="facebook.com"||new URL(i).hostname.endsWith(".facebook.com"))&&(r="Facebook profile"),n.setAttribute("aria-label",r),n.setAttribute("title",r)}else!n.getAttribute("title")&&n.getAttribute("aria-label")&&n.setAttribute("title",n.getAttribute("aria-label"))}),document.querySelectorAll("a").forEach(n=>{if(n.getAttribute("aria-label")){n.getAttribute("title")||n.setAttribute("title",n.getAttribute("aria-label"));return}const o=n.textContent.trim().length>0,i=!!n.querySelector("i, svg");if(o||!i)return;const r=n.getAttribute("href")||"";let a="Link";new URL(r).hostname==="linkedin.com"||new URL(r).hostname.endsWith(".linkedin.com")?a="LinkedIn":new URL(r).hostname==="facebook.com"||new URL(r).hostname.endsWith(".facebook.com")?a="Facebook":new URL(r).hostname==="x.com"||new URL(r).hostname.endsWith(".x.com")||new URL(r).hostname==="twitter.com"||new URL(r).hostname.endsWith(".twitter.com")?a="X profile":r.startsWith("mailto:")?a="Email":r==="#"&&(a="Social profile"),n.setAttribute("aria-label",a),n.setAttribute("title",a)})}function connectFormLabels(){document.querySelectorAll("form").forEach((t,n)=>{t.querySelectorAll("label").forEach((i,r)=>{if(i.getAttribute("for"))return;const a=i.parentElement?i.parentElement.querySelector("input, select, textarea"):null;a&&(a.id||(a.id=`form-${n}-field-${r}`),i.setAttribute("for",a.id),a.getAttribute("aria-label")||a.setAttribute("aria-label",i.textContent.trim()),a.getAttribute("title")||a.setAttribute("title",i.textContent.trim()))})})}function optimizeImages(){document.querySelectorAll("img").forEach((t,n)=>{t.hasAttribute("decoding")||t.setAttribute("decoding","async"),!t.hasAttribute("loading")&&n>2&&t.setAttribute("loading","lazy"),t.closest(".ticker-track")&&(t.setAttribute("loading","lazy"),t.setAttribute("fetchpriority","low"))})}function initializeTickerImageFallback(){document.querySelectorAll(".embla-ticker img").forEach(e=>{e.addEventListener("error",()=>{e.hidden=true,e.setAttribute("aria-hidden","true");const t=e.closest("a");t&&t.setAttribute("aria-label",(e.alt||"Client")+" logo unavailable")})})}function initializeTicker(){const e=document.getElementById("clients-ticker");if(!e||e._emblaInstance||typeof EmblaCarousel=="undefined")return;const t=[];typeof EmblaCarouselAutoScroll!="undefined"&&t.push(EmblaCarouselAutoScroll({playOnInit:!0,startDelay:0,speed:1,direction:"forward",stopOnInteraction:!1,stopOnMouseEnter:!0,stopOnFocusIn:!1}));const n=EmblaCarousel(e,{loop:!0,dragFree:!0,align:"start",containScroll:!1},t);e._emblaInstance=n,n.on("pointerDown",()=>e.classList.add("is-dragging")),n.on("pointerUp",()=>e.classList.remove("is-dragging"))}function registerServiceWorker(){"serviceWorker"in navigator&&window.addEventListener("load",()=>{const e=!!navigator.serviceWorker.controller;let t=!1;navigator.serviceWorker.addEventListener("controllerchange",()=>{!e||t||(t=!0,window.location.reload())}),navigator.serviceWorker.register("/sw.js").catch(()=>{})})}function scrollToElement(e){const t=document.querySelector(e);t&&t.scrollIntoView({behavior:"smooth"})}function debounce(e,t){let n;return function(...i){clearTimeout(n),n=setTimeout(()=>{e(...i)},t)}}function isInViewport(e){const t=e.getBoundingClientRect();return t.top>=0&&t.left>=0&&t.bottom<=(window.innerHeight||document.documentElement.clientHeight)&&t.right<=(window.innerWidth||document.documentElement.clientWidth)}function initializeSidebarScrollIndicator(){const e=document.getElementById("sidebar-scroll-area"),t=document.getElementById("sidebar-scroll-indicator");if(!e||!t)return;const n=()=>{const o=e.scrollTop+e.clientHeight>=e.scrollHeight-4;t.style.opacity=o?"0":"1"};n(),e.addEventListener("scroll",n,{passive:!0})}function initializeNewsletterForm(){const e=Array.from(document.querySelectorAll('form[name="newsletter-subscribe"]'));if(!e.length)return;const t=(n,o={})=>{const i=!!o.clearFeedback;e.forEach(r=>{const a=ensureNewsletterFeedbackElement(r),c=ensureNewsletterUnsubscribeElement(r,a);i&&updateNewsletterFeedback(a,null),syncNewsletterSubscriptionUi(r,c,n)})};t(readStoredNewsletterSubscription(),{clearFeedback:!0}),e.forEach(n=>{n.setAttribute("action","/api/subscribers"),n.setAttribute("method","POST");const o=ensureNewsletterFeedbackElement(n),i=ensureNewsletterUnsubscribeElement(n,o);if(!n.querySelector("[data-newsletter-cookie-notice]")){const notice=document.createElement("p");notice.dataset.newsletterCookieNotice="true";notice.className="mt-2 text-xs leading-relaxed text-gray-500";notice.textContent="If you subscribe, this device stores a first-party cookie for up to 12 months to remember your subscription and provide an unsubscribe control. It is only set after you submit this form.";n.appendChild(notice)}i.button.addEventListener("click",async()=>{const r=readStoredNewsletterSubscription();if(!r){clearStoredNewsletterSubscription(),t(null,{clearFeedback:!0});return}const a=i.button.textContent;i.button.textContent="Unsubscribing...",i.button.disabled=!0,updateNewsletterFeedback(o,null);try{const c=new URLSearchParams;r.id?c.set("id",r.id):r.email&&c.set("email",r.email);const s=await fetch(`/api/subscribers?${c.toString()}`,{method:"DELETE",headers:{Accept:"application/json"}}),l=await s.json().catch(()=>null);if(!s.ok&&s.status!==404)throw new Error(l&&l.message?l.message:"Unsubscribe failed.");clearStoredNewsletterSubscription(),t(null,{clearFeedback:!0}),updateNewsletterFeedback(o,{tone:"success",title:"You have been unsubscribed.",body:"The newsletter subscribe box is available again if you want to join later."})}catch(c){i.button.textContent=a,i.button.disabled=!1,updateNewsletterFeedback(o,{tone:"error",title:"Unsubscribe failed.",body:c instanceof Error?c.message:"Please try again in a moment."})}}),n.addEventListener("submit",async r=>{r.preventDefault();const a=n.querySelector('input[name="email"]'),c=n.querySelector('button[type="submit"]');if(!a||!c)return;const s=a.value.trim();if(!s||!a.checkValidity()){a.reportValidity();return}const l=c.textContent;c.textContent="Subscribing...",c.disabled=!0,updateNewsletterFeedback(o,null);try{const d=await fetch("/api/subscribers",{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json"},body:JSON.stringify({email:s})}),u=await d.json().catch(()=>null);if(!d.ok)throw new Error(u&&u.message?u.message:"Subscription failed.");const m=saveStoredNewsletterSubscription(u&&typeof u=="object"?u.subscriber||u:{email:s});n.reset(),c.textContent=l,c.disabled=!1,t(m),updateNewsletterFeedback(o,u&&u.message==="Already subscribed"?{tone:"info",title:"Already subscribed.",body:"That email address is already on the Compass Consult newsletter list on this device."}:{tone:"success",title:"Thanks for subscribing.",body:"You have been added to the Compass Consult newsletter list on this device."})}catch(d){c.textContent=l,c.disabled=!1,updateNewsletterFeedback(o,{tone:"error",title:"Subscription failed.",body:d instanceof Error?d.message:"Please try again in a moment."})}})})}function ensureNewsletterUnsubscribeElement(e,t){const n=t.nextElementSibling;if(n&&n instanceof HTMLDivElement&&n.dataset.newsletterUnsubscribe==="true")return{container:n,button:n.querySelector("[data-newsletter-unsubscribe-button]"),email:n.querySelector("[data-newsletter-subscribed-email]")};const o=document.createElement("div");o.dataset.newsletterUnsubscribe="true",o.hidden=!0,o.className="mt-3 rounded-lg border border-gray-700 bg-gray-800/70 px-4 py-3 text-sm text-gray-200";const i=document.createElement("p");i.className="leading-6",i.innerHTML='You are already subscribed<span data-newsletter-subscribed-email class="font-semibold text-white"></span>.';const r=document.createElement("button");return r.type="button",r.dataset.newsletterUnsubscribeButton="true",r.className="mt-3 inline-flex min-h-[2.75rem] items-center justify-center rounded-lg border border-red-400/35 px-4 py-2 font-semibold text-red-100 transition-colors hover:border-red-300 hover:bg-red-500/10",r.textContent="Unsubscribe",o.append(i,r),t.insertAdjacentElement("afterend",o),{container:o,button:r,email:o.querySelector("[data-newsletter-subscribed-email]")}}function syncNewsletterSubscriptionUi(e,t,n){const o=!!n,i=e.querySelectorAll("input, button");if(e.hidden=o,e.setAttribute("aria-hidden",String(o)),i.forEach(r=>{r.disabled=o}),t.container.hidden=!o,t.button.disabled=!1,t.button.textContent="Unsubscribe",!o){t.email.textContent="";return}t.email.textContent=n.email?` as ${n.email}`:""}function ensureNewsletterFeedbackElement(e){const t=e.nextElementSibling;if(t&&t instanceof HTMLDivElement&&t.dataset.newsletterFeedback==="true")return t;const n=document.createElement("div");return n.dataset.newsletterFeedback="true",n.hidden=!0,n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),e.insertAdjacentElement("afterend",n),n}function updateNewsletterFeedback(e,t){if(!t){e.hidden=!0,e.textContent="",e.className="";return}const n={success:"border-green-700/40 bg-green-950/40 text-green-100",info:"border-sky-700/40 bg-sky-950/40 text-sky-100",error:"border-red-700/40 bg-red-950/40 text-red-100"};e.hidden=!1,e.className=`mt-3 rounded-lg border px-4 py-3 text-sm ${n[t.tone]}`,e.textContent="";const o=document.createElement("strong");o.className="block text-white",o.textContent=t.title;const i=document.createElement("span");i.className="mt-1 block",i.textContent=t.body,e.appendChild(o),e.appendChild(i)}function initializeContactForm(){const e=document.getElementById("contact-form");if(!e)return;const t=[{name:"name",validate:n=>n.trim().length>0},{name:"email",validate:n=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.trim())},{name:"message",validate:n=>n.trim().length>0}];t.forEach(({name:n})=>{const o=e.querySelector(`[name="${n}"]`);o&&o.addEventListener("input",()=>{o.classList.remove("border-red-400");const i=e.querySelector(`[data-error="${n}"]`);i&&i.classList.add("hidden")})}),e.addEventListener("submit",async n=>{n.preventDefault();let o=!0;if(t.forEach(({name:c,validate:s})=>{const l=e.querySelector(`[name="${c}"]`),d=e.querySelector(`[data-error="${c}"]`);l&&(s(l.value)?(l.classList.remove("border-red-400"),d&&d.classList.add("hidden")):(o=!1,l.classList.add("border-red-400"),d&&d.classList.remove("hidden")))}),!o)return;const i=e.querySelector('button[type="submit"]'),r=i.textContent;i.textContent="Sending...",i.disabled=!0;const a=document.getElementById("contact-error");a&&a.classList.add("hidden");try{const c=new FormData(e);if(!(await fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(c).toString()})).ok)throw new Error("Submission failed");e.classList.add("hidden");const l=document.getElementById("contact-success");l&&(l.classList.remove("hidden"),window.lucide&&window.lucide.createIcons())}catch(c){i.textContent=r,i.disabled=!1,a&&a.classList.remove("hidden")}})}window.CompassConsult={scrollToElement,debounce,isInViewport,initializeMobileMenu,initializeRevealAnimations,hasCookieConsent,openCookiePreferences:()=>{window.CompassConsultCookieConsent&&window.CompassConsultCookieConsent.openPreferences()},getCookiePreferences:()=>readStoredCookieConsent()||buildCookieConsent()};
