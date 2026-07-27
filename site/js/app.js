"use strict";

/* ============ STATE ============ */
const state = {
  route: (typeof location !== "undefined" && location.hash.includes("upgrade")) ? "upgrade" : "landing",
  lang: "vn",
  mobileOpen: false,
  activeFeature: 0,
  autoPlay: true,
  featureImageIndex: {}, // feature index -> image index (shared by desktop + mobile)
  expandedMobile: null,
  openFaq: null,
  billing: "sixM", // landing pricing tab: sixM | yearly

  // upgrade flow
  up_screen: "entry", // entry | otp | step1 | step2 | step3
  up_error: null,
  up_lastInput: "",
  up_account: null,
  up_otpError: null,
  up_otpSeconds: 30,
  up_billingDuration: "6m", // 6m | 12m
  up_promo: "",
  up_appliedPromo: null,
  up_planOpen: false,
};

let autoplayTimer = null;
let otpTimer = null;
let touchStartX = 0;
let touchEndX = 0;

function setState(patch) {
  Object.assign(state, patch);
  render();
}

function escapeAttr(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function icon(name, cls, style) {
  return `<i data-lucide="${name}"${cls ? ` class="${cls}"` : ""}${style ? ` style="${style}"` : ""}></i>`;
}

/* ============ ROOT RENDER ============ */
function render() {
  const app = document.getElementById("app");
  app.innerHTML = state.route === "upgrade" ? renderUpgrade() : renderLanding();
  afterRender();
}

function afterRender() {
  if (window.lucide) requestAnimationFrame(() => window.lucide.createIcons());
}

/* ============ LANDING ============ */
function renderLanding() {
  const tt = t();
  return `
  <div class="min-h-screen bg-white">
    ${renderHeader(tt)}
    ${renderHero(tt)}
    ${renderPain(tt)}
    ${renderValue(tt)}
    ${renderBrandStory(tt)}
    ${renderFeaturesSection(tt)}
    ${renderDemo(tt)}
    ${renderComparisonSection(tt)}
    ${renderPricingSection(tt)}
    ${renderSocialProof(tt)}
    ${renderFinalCTA(tt)}
    ${renderFAQSection(tt)}
    ${renderFooter(tt)}
  </div>`;
}

function renderLangToggle() {
  const activeStyle = "background: linear-gradient(135deg,#00BFFF,#66FFDD); color: #fff; box-shadow: 0 1px 2px rgba(0,0,0,0.05);";
  const inactiveStyle = "color: #6B7280; background: transparent;";
  return `
  <div class="flex items-center rounded-full p-1 border" style="background: #F1F5F9; border-color: #E5E7EB;">
    <button data-action="set-lang" data-lang="en" class="px-3 py-1 text-sm font-medium rounded-full transition-all" style="${state.lang === "en" ? activeStyle : inactiveStyle}">EN</button>
    <button data-action="set-lang" data-lang="vn" class="px-3 py-1 text-sm font-medium rounded-full transition-all" style="${state.lang === "vn" ? activeStyle : inactiveStyle}">VN</button>
  </div>`;
}

function renderHeader(tt) {
  return `
  <header class="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex h-16 items-center justify-between">
        <a href="#/" data-action="go-home" class="flex items-center space-x-2">
          <img src="assets/tinyclean-logo.png" alt="TinyClean" class="h-8 w-8 object-contain">
          <span class="text-xl font-bold text-gradient">TinyClean</span>
        </a>
        <nav class="hidden lg:flex items-center space-x-8">
          <a href="#brand-story" class="text-base font-medium text-gray-900 hover:text-[#00BFFF] transition-colors">${tt.nav_story}</a>
          <a href="#features" class="text-base font-medium text-gray-900 hover:text-[#00BFFF] transition-colors">${tt.nav_features}</a>
          <a href="#pricing" class="text-base font-medium text-gray-900 hover:text-[#00BFFF] transition-colors">${tt.nav_pricing}</a>
          <a href="#social-proof" class="text-base font-medium text-gray-900 hover:text-[#00BFFF] transition-colors">${tt.nav_testimonials}</a>
          <a href="#/upgrade" data-action="go-upgrade" class="text-base font-medium text-gray-900 hover:text-[#00BFFF] transition-colors">${tt.nav_checkout}</a>
        </nav>
        <div class="hidden lg:flex items-center space-x-4">
          ${renderLangToggle()}
          <button class="btn-electric px-5 py-2.5 rounded-xl text-base font-medium">${tt.cta_try}</button>
        </div>
        <button class="lg:hidden" data-action="toggle-mobile" aria-label="Menu">
          ${icon(state.mobileOpen ? "x" : "menu", "w-6 h-6")}
        </button>
      </div>
      ${state.mobileOpen ? `
      <div class="lg:hidden py-4 border-t">
        <nav class="flex flex-col space-y-4">
          <a href="#brand-story" data-action="close-mobile" class="block px-4 py-2 text-base font-medium text-gray-900 hover:text-[#00BFFF] text-left">${tt.nav_story}</a>
          <a href="#features" data-action="close-mobile" class="block px-4 py-2 text-base font-medium text-gray-900 hover:text-[#00BFFF] text-left">${tt.nav_features}</a>
          <a href="#pricing" data-action="close-mobile" class="block px-4 py-2 text-base font-medium text-gray-900 hover:text-[#00BFFF] text-left">${tt.nav_pricing}</a>
          <a href="#social-proof" data-action="close-mobile" class="block px-4 py-2 text-base font-medium text-gray-900 hover:text-[#00BFFF] text-left">${tt.nav_testimonials}</a>
          <a href="#/upgrade" data-action="go-upgrade-mobile" class="block px-4 py-2 text-base font-medium text-gray-900 hover:text-[#00BFFF] text-left">${tt.nav_checkout}</a>
          <div class="border-t pt-4 px-4 space-y-4">
            <div class="flex justify-center">${renderLangToggle()}</div>
            <button data-action="close-mobile" class="btn-electric w-full py-2.5 rounded-xl text-base font-medium">${tt.cta_try}</button>
          </div>
        </nav>
      </div>` : ""}
    </div>
  </header>`;
}

function renderHero(tt) {
  return `
  <section class="relative overflow-hidden py-16 lg:py-24" style="background: linear-gradient(135deg, #EFF9FF, #FFFFFF, #E6FBF6);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div class="space-y-8">
          <h1 class="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-snug lg:leading-tight">
            ${tt.hero_title_1}<span class="text-gradient">${tt.hero_title_2}</span>
          </h1>
          <p class="text-xl text-gray-500 leading-relaxed">${tt.hero_sub}</p>
          <div class="flex flex-col sm:flex-row gap-4">
            <button class="btn-electric text-lg px-8 py-3 rounded-xl font-medium">${tt.cta_try}</button>
            <button class="btn-lift border-2 px-8 py-3 text-lg font-semibold rounded-xl hover:bg-[#00E6B8]/10" style="border-color:#00E6B8;color:#00E6B8;">${tt.cta_contact}</button>
          </div>
        </div>
        <div class="relative">
          <div class="relative z-10 rounded-2xl overflow-hidden shadow-2xl">
            <img src="assets/laundry-hero.jpg" alt="Laundry" class="w-full h-auto object-cover">
            <div class="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="absolute top-20 left-10 w-64 h-64 rounded-full blur-3xl" style="background: rgba(0,200,255,0.10);"></div>
    <div class="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl" style="background: rgba(0,230,184,0.10);"></div>
  </section>`;
}

function renderPain(tt) {
  return `
  <section class="pt-16 pb-8 lg:pt-24 lg:pb-12 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div class="relative">
          <div class="relative rounded-2xl overflow-hidden shadow-2xl">
            <img src="assets/pain-points-stress.jpg" alt="Problems" class="w-full h-80 lg:h-96 object-cover grayscale">
            <div class="absolute inset-0" style="background: linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.4), transparent);"></div>
          </div>
          <div class="absolute -bottom-6 -left-6 lg:left-auto lg:-right-6 bg-white rounded-xl shadow-xl p-6 border border-gray-200">
            <div class="flex items-center gap-6">
              <div class="text-center">
                <div class="flex items-center gap-1 text-red-500 justify-center">${icon("trending-down", "w-5 h-5")}<span class="text-2xl font-bold">18%</span></div>
                <p class="text-sm text-gray-500">${tt.pain_revloss}</p>
              </div>
              <div class="h-12 w-px bg-gray-200"></div>
              <div class="text-center">
                <div class="flex items-center gap-1 text-yellow-500 justify-center">${icon("clock", "w-5 h-5")}<span class="text-2xl font-bold">8-10H</span></div>
                <p class="text-sm text-gray-500">${tt.pain_hrs}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="space-y-8">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">${tt.pain_title_1}<span class="text-red-500">${tt.pain_title_2}</span></h2>
          <div class="space-y-4">
            <div class="flex items-start gap-3">${icon("x-circle", "w-6 h-6 text-red-500 flex-shrink-0 mt-0.5")}<span class="text-lg text-gray-900"><strong class="text-red-500">${tt.pain_1_b}</strong>${tt.pain_1_n}</span></div>
            <div class="flex items-start gap-3">${icon("x-circle", "w-6 h-6 text-red-500 flex-shrink-0 mt-0.5")}<span class="text-lg text-gray-900"><strong class="text-red-500">${tt.pain_2_b}</strong>${tt.pain_2_n}</span></div>
            <div class="flex items-start gap-3">${icon("x-circle", "w-6 h-6 text-red-500 flex-shrink-0 mt-0.5")}<span class="text-lg text-gray-900"><strong class="text-red-500">${tt.pain_3_b}</strong>${tt.pain_3_n}</span></div>
          </div>
          <button class="btn-lift bg-red-500 hover:bg-red-600 text-white text-lg px-8 py-3 rounded-xl font-medium">${tt.pain_cta}</button>
        </div>
      </div>
    </div>
  </section>`;
}

function renderValue(tt) {
  return `
  <section id="value-proposition" class="py-16 lg:py-24 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div class="relative order-1 lg:order-2">
          <div class="relative rounded-2xl overflow-hidden shadow-2xl">
            <img src="assets/value-proposition-laundry.jpg" alt="Value" class="w-full h-80 lg:h-96 object-cover">
            <div class="absolute inset-0" style="background: linear-gradient(to top, rgba(11,18,32,0.8), transparent, transparent);"></div>
          </div>
          <div class="absolute -bottom-6 -left-6 lg:left-auto lg:-right-6 bg-white rounded-xl shadow-xl p-6 border border-gray-200">
            <div class="flex items-center gap-6">
              <div class="text-center">
                <div class="flex items-center gap-1" style="color:#00E6B8;">${icon("trending-up", "w-5 h-5")}<span class="text-2xl font-bold">28%</span></div>
                <p class="text-sm text-gray-500">${tt.val_revenue}</p>
              </div>
              <div class="h-12 w-px bg-gray-200"></div>
              <div class="text-center">
                <div class="flex items-center justify-center gap-1" style="color:#00BFFF;">${icon("clock", "w-5 h-5")}<span class="text-2xl font-bold">1-2H</span></div>
                <p class="text-sm text-gray-500">${tt.pain_hrs}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="space-y-8 order-2 lg:order-1 mt-8 lg:mt-0">
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">${tt.val_title_1}<span class="text-gradient">${tt.val_title_2}</span></h2>
          <div class="space-y-4">
            <div class="flex items-start gap-3">${icon("check-circle", "w-6 h-6 flex-shrink-0 mt-0.5", "color:#00E6B8;")}<span class="text-lg text-gray-900"><strong style="color:#00E6B8;">${tt.val_1_b}</strong>${tt.val_1_n}</span></div>
            <div class="flex items-start gap-3">${icon("check-circle", "w-6 h-6 flex-shrink-0 mt-0.5", "color:#00E6B8;")}<span class="text-lg text-gray-900"><strong style="color:#00E6B8;">${tt.val_2_b}</strong>${tt.val_2_n}</span></div>
            <div class="flex items-start gap-3">${icon("check-circle", "w-6 h-6 flex-shrink-0 mt-0.5", "color:#00E6B8;")}<span class="text-lg text-gray-900"><strong style="color:#00E6B8;">${tt.val_3_b}</strong>${tt.val_3_n}</span></div>
          </div>
          <div class="flex flex-col sm:flex-row gap-4">
            <a href="#features" class="btn-electric text-lg px-8 py-3 rounded-xl font-medium inline-flex items-center justify-center">${tt.cta_try}</a>
            <button class="btn-lift border-2 px-8 py-3 text-lg font-semibold rounded-xl hover:bg-[#00E6B8]/10" style="border-color:#00E6B8;color:#00E6B8;">${tt.cta_contact}</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function renderBrandStory(tt) {
  return `
  <section id="brand-story" class="py-20" style="background: linear-gradient(135deg, rgba(0,200,255,0.05), #FFFFFF, rgba(0,230,184,0.05));">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div class="order-2 lg:order-1">
          <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6" style="background: rgba(0,200,255,0.1); color: #00BFFF;">
            <span class="w-2 h-2 rounded-full animate-pulse" style="background: #00BFFF;"></span>
            ${tt.brand_badge}
          </div>
          <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">${tt.brand_title}</h2>
          <div class="space-y-4 text-gray-500 text-lg leading-relaxed mb-8">
            <p>${tt.brand_p1_1}<strong class="font-bold text-gray-900">${tt.brand_p1_b1}</strong>${tt.brand_p1_2}<strong class="font-bold text-gray-900">${tt.brand_p1_b2}</strong>${tt.brand_p1_3}<strong class="font-bold text-gray-900">${tt.brand_p1_b3}</strong>${tt.brand_p1_4}</p>
            <p>${tt.brand_p2_1}<strong class="font-bold text-gray-900">${tt.brand_p2_b}</strong>${tt.brand_p2_2}</p>
            <p>${tt.brand_p3}</p>
          </div>
          <div class="grid grid-cols-3 gap-6 mb-8 p-6 bg-white rounded-2xl shadow-lg border border-gray-200">
            <div class="text-center"><div class="text-2xl sm:text-3xl font-bold" style="color:#00BFFF;">50+</div><div class="text-sm text-gray-500">${tt.stat1}</div></div>
            <div class="text-center border-x border-gray-200"><div class="text-2xl sm:text-3xl font-bold" style="color:#00E6B8;">10+</div><div class="text-sm text-gray-500">${tt.stat2}</div></div>
            <div class="text-center"><div class="text-2xl sm:text-3xl font-bold" style="color:#00BFFF;">98%</div><div class="text-sm text-gray-500">${tt.stat3}</div></div>
          </div>
          <div class="flex flex-col sm:flex-row gap-4">
            <a href="#features" class="btn-electric text-lg px-8 py-3 rounded-xl font-medium inline-flex items-center justify-center">${tt.brand_cta_features}</a>
            <button class="btn-lift border-2 px-8 py-3 text-lg font-semibold rounded-xl hover:bg-[#00E6B8]/10" style="border-color:#00E6B8;color:#00E6B8;">${tt.cta_contact}</button>
          </div>
        </div>
        <div class="order-1 lg:order-2 relative">
          <div class="relative">
            <div class="rounded-3xl overflow-hidden shadow-2xl">
              <img src="https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&h=600&fit=crop" alt="Laundry shop" class="w-full h-auto object-cover">
            </div>
            <div class="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 hidden sm:block border border-gray-200">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-xl flex items-center justify-center" style="background: linear-gradient(135deg,#00BFFF,#00E6B8);"><span class="text-white text-xl">🚀</span></div>
                <div><div class="font-bold text-gray-900">${tt.brand_card1_t}</div><div class="text-sm text-gray-500">${tt.brand_card1_d}</div></div>
              </div>
            </div>
            <div class="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl p-4 hidden sm:block border border-gray-200">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-xl flex items-center justify-center" style="background: linear-gradient(135deg,#00E6B8,#00BFFF);"><span class="text-white text-xl">💡</span></div>
                <div><div class="font-bold text-gray-900">${tt.brand_card2_t}</div><div class="text-sm text-gray-500">${tt.brand_card2_d}</div></div>
              </div>
            </div>
            <div class="absolute -z-10 top-8 right-8 w-full h-full rounded-3xl" style="background: linear-gradient(135deg, rgba(0,184,230,0.2), rgba(0,230,184,0.2));"></div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ============ FEATURES ============ */
function renderFeaturesSection(tt) {
  return `
  <section id="features" class="py-16 lg:py-24" style="background: linear-gradient(180deg,#fff,#F9FAFB);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16">
        <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">${tt.feat_title}</h2>
        <p class="text-lg text-gray-500 max-w-2xl mx-auto">${tt.feat_sub}</p>
      </div>
      ${renderFeaturesBlock(tt)}
    </div>
  </section>`;
}

function renderFeaturesBlock(tt) {
  const f = FEATURES_LIST;
  const activeF = f[state.activeFeature];
  const featureImageIndex = state.featureImageIndex[state.activeFeature] || 0;

  const desktopList = f.map((feat, i) => {
    const isActive = state.activeFeature === i;
    return `
    <div data-action="select-feature" data-index="${i}" class="relative p-6 rounded-2xl cursor-pointer transition-all duration-300 bg-white shadow-lg border-2 ${isActive ? "scale-105 border-blue-500 shadow-xl" : "border-gray-200 hover:border-blue-300"}">
      ${isActive ? `<div class="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-16 bg-blue-500 rounded-r-full"></div>` : ""}
      <div class="flex items-start gap-4">
        <div class="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center" style="background: ${feat.color}">${icon(feat.icon, "w-6 h-6 text-white")}</div>
        <div class="flex-1">
          <h3 class="text-lg font-bold mb-2 ${isActive ? "text-gray-900" : "text-gray-700"}">${feat.title}</h3>
          <p class="text-base ${isActive ? "text-gray-600" : "text-gray-500"}">${feat.desc}</p>
        </div>
        ${isActive ? `<div class="flex-shrink-0"><div class="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">${icon("check", "w-4 h-4 text-white")}</div></div>` : ""}
      </div>
      ${(isActive && state.autoPlay) ? `<div class="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 rounded-b-2xl overflow-hidden"><div class="h-full bg-gradient-to-r from-blue-500 to-cyan-500 animate-progress"></div></div>` : ""}
    </div>`;
  }).join("");

  const phoneMockup = `
  <div class="hidden lg:block relative flex justify-start self-start">
    <div class="absolute inset-0 bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 rounded-[2rem] blur-3xl opacity-50"></div>
    <div class="relative mx-auto w-full max-w-[280px] lg:max-w-[320px]">
      ${activeF.images.length > 1 ? `
      <button data-action="feature-prev" ${featureImageIndex === 0 ? "disabled" : ""} class="absolute -left-12 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30">${icon("chevron-left", "w-5 h-5 text-gray-700")}</button>
      <button data-action="feature-next" ${featureImageIndex === activeF.images.length - 1 ? "disabled" : ""} class="absolute -right-12 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30">${icon("chevron-right", "w-5 h-5 text-gray-700")}</button>` : ""}
      <div class="relative bg-black rounded-[2.5rem] p-2.5 shadow-2xl">
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10"></div>
        <div class="relative bg-white rounded-[2rem] overflow-hidden" style="aspect-ratio: 9/19;">
          <img src="${activeF.images[featureImageIndex]}" alt="${escapeAttr(activeF.title)}" class="w-full h-full object-cover">
          <div class="absolute inset-0" style="background: linear-gradient(to top, rgba(0,0,0,0.7), transparent, transparent);"></div>
          <div class="absolute bottom-0 left-0 right-0 p-4 text-white">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mb-2" style="background: ${activeF.color}">${icon(activeF.icon, "w-3 h-3")}<span class="text-[10px] font-semibold">Tính năng ${state.activeFeature + 1}</span></div>
            <h4 class="text-sm font-bold mb-1">${activeF.title}</h4>
            <p class="text-xs text-gray-200">${activeF.desc}</p>
          </div>
        </div>
        <div class="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-24 h-1 bg-white/30 rounded-full"></div>
      </div>
      ${activeF.images.length > 1 ? `
      <div class="flex justify-center mt-3 gap-1.5">
        ${activeF.images.map((_, j) => `<button data-action="feature-dot" data-img="${j}" class="rounded-full transition-all ${j === featureImageIndex ? "w-6 h-2 bg-blue-500" : "w-2 h-2 bg-gray-300"}"></button>`).join("")}
      </div>` : ""}
    </div>
  </div>`;

  const mobileAccordion = `
  <div class="lg:hidden space-y-3">
    ${f.map((feat, i) => {
      const isExpanded = state.expandedMobile === i;
      const imgIdx = state.featureImageIndex[i] || 0;
      return `
      <div class="bg-white rounded-2xl border-2 transition-all duration-300 overflow-visible ${isExpanded ? "border-blue-500 shadow-xl" : "border-gray-200 shadow-md"}">
        <div class="p-4">
          <div class="flex items-start gap-3">
            <div class="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center" style="background: ${feat.color}">${icon(feat.icon, "w-6 h-6 text-white")}</div>
            <div class="flex-1 min-w-0">
              <h3 class="text-lg font-bold text-gray-900 mb-1">${feat.title}</h3>
              <p class="text-base text-gray-600 mb-3">${feat.desc}</p>
              <button data-action="toggle-mobile-feature" data-index="${i}" class="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${isExpanded ? "text-white shadow-lg" : "bg-blue-50 text-blue-600 hover:bg-blue-100"}" ${isExpanded ? `style="background: linear-gradient(to right, #2563EB, #0D9488);"` : ""}>
                ${icon("smartphone", "w-4 h-4")}${tt.feat_view_app}
              </button>
            </div>
          </div>
        </div>
        <div class="feat-mobile-panel" style="${isExpanded ? "max-height:700px;opacity:1;overflow:visible;" : "max-height:0;opacity:0;overflow:hidden;"}">
          <div class="px-4 pb-6 pt-2">
            <div class="relative mx-auto w-full" style="max-width:280px;">
              ${feat.images.length > 1 ? `
              <button data-action="mobile-feature-prev" data-index="${i}" ${imgIdx === 0 ? "disabled" : ""} class="absolute -left-10 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30">${icon("chevron-left", "w-4 h-4 text-gray-700")}</button>
              <button data-action="mobile-feature-next" data-index="${i}" ${imgIdx === feat.images.length - 1 ? "disabled" : ""} class="absolute -right-10 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 disabled:opacity-30">${icon("chevron-right", "w-4 h-4 text-gray-700")}</button>` : ""}
              <div class="relative bg-black rounded-[2.5rem] p-2.5 shadow-2xl">
                <div class="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10"></div>
                <div class="relative bg-white rounded-[2rem] overflow-hidden" data-swipe data-feature-index="${i}" style="aspect-ratio: 9/18.5;">
                  ${feat.images.map((img, j) => `
                  <img src="${img}" alt="${escapeAttr(feat.title)} ${j + 1}" class="feat-slide absolute inset-0 w-full h-full object-cover" style="opacity:${j === imgIdx ? 1 : 0};transform:${j === imgIdx ? "translateX(0)" : (j < imgIdx ? "translateX(-100%)" : "translateX(100%)")};">`).join("")}
                  ${feat.images.length > 1 ? `
                  <div class="absolute top-8 left-1/2 -translate-x-1/2 flex gap-1 z-20">
                    ${feat.images.map((_, j) => `<div class="rounded-full transition-all duration-300 ${j === imgIdx ? "w-4 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40"}"></div>`).join("")}
                  </div>` : ""}
                  <div class="absolute inset-0" style="background: linear-gradient(to top, rgba(0,0,0,0.7), transparent, transparent);"></div>
                  <div class="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mb-2" style="background: ${feat.color}">${icon(feat.icon, "w-3 h-3")}<span class="text-[10px] font-semibold">Tính năng ${i + 1}</span></div>
                    <h4 class="text-sm font-bold mb-1">${feat.title}</h4>
                    <p class="text-xs text-gray-200">${feat.desc}</p>
                  </div>
                </div>
              </div>
              ${feat.images.length > 1 ? `
              <div class="flex justify-center mt-3 gap-1.5">
                ${feat.images.map((_, j) => `<button data-action="mobile-feature-dot" data-index="${i}" data-img="${j}" class="rounded-full transition-all ${j === imgIdx ? "w-6 h-2 bg-blue-500" : "w-2 h-2 bg-gray-300"}"></button>`).join("")}
              </div>` : ""}
            </div>
          </div>
        </div>
      </div>`;
    }).join("")}
  </div>`;

  return `
  <div class="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
    <div class="hidden lg:block space-y-4">${desktopList}</div>
    ${phoneMockup}
    ${mobileAccordion}
  </div>`;
}

function renderDemo(tt) {
  return `
  <section class="py-16 lg:py-24 gradient-dark">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-12">
        <h2 class="text-3xl md:text-4xl font-bold text-white mb-4">${tt.demo_title}</h2>
        <p class="text-lg text-white/70">${tt.demo_sub}</p>
      </div>
      <div class="max-w-4xl mx-auto">
        <div class="space-y-6">
          <div class="relative group cursor-pointer rounded-xl overflow-hidden shadow-2xl">
            <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=600&fit=crop" alt="Dashboard" class="w-full h-80 lg:h-96 object-cover transition-all duration-300 group-hover:scale-105">
            <div class="absolute inset-0 bg-slate-900/40 group-hover:bg-slate-900/60 transition-colors"></div>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <div class="bg-white rounded-full p-6 shadow-2xl transition-transform group-hover:scale-110">${icon("play", "w-10 h-10", "color:#00BFFF; fill:currentColor;")}</div>
              <span class="mt-4 text-white font-medium flex items-center gap-2">${icon("play", "w-4 h-4")} ${tt.demo_watch}</span>
            </div>
          </div>
          <div class="flex flex-wrap gap-4 justify-center">
            <div class="flex items-center gap-2 text-white/90">${icon("check", "w-5 h-5", "color:#00E6B8;")}<span>${tt.demo_vi}</span></div>
            <div class="flex items-center gap-2 text-white/90">${icon("check", "w-5 h-5", "color:#00E6B8;")}<span>${tt.demo_easy}</span></div>
          </div>
        </div>
      </div>
      <div class="flex flex-col md:flex-row justify-center gap-4 mt-12">
        <button class="btn-electric text-lg px-8 py-3 rounded-xl font-medium inline-flex items-center justify-center">${tt.cta_try}</button>
        <button class="btn-lift border-2 px-8 py-3 text-lg font-semibold rounded-xl hover:bg-[#00E6B8]/10" style="border-color:#00E6B8;color:#00E6B8;">${tt.cta_contact}</button>
      </div>
    </div>
  </section>`;
}

/* ============ COMPARISON ============ */
function renderComparisonSection(tt) {
  return `
  <section id="comparison" class="py-16 lg:py-24" style="background: rgba(220,225,235,0.3);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      ${renderComparisonTable(tt)}
    </div>
  </section>`;
}

function renderComparisonTable(tt) {
  const rows = COMPARE_ROWS[state.lang] || COMPARE_ROWS.vn;
  const titleParts = tt.cmp_title.split("TinyClean");
  const gradTitle = titleParts.map((p, i) => (i > 0 ? `<span style="background: linear-gradient(135deg,#00BFFF,#00E6B8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">TinyClean</span>${p}` : p)).join("");

  const desktopRows = rows.map((r, i) => `
    <div class="grid grid-cols-12" style="background: ${i % 2 === 0 ? "#fff" : "#F9FAFB"};">
      <div class="col-span-4 px-5 py-4 text-lg font-semibold" style="color:#111827;">${r.criterion}</div>
      <div class="col-span-4 px-5 py-4 text-lg flex items-start gap-2" style="color:#065F46; background: ${i % 2 === 0 ? "rgba(0,230,184,0.04)" : "rgba(0,230,184,0.07)"};">${icon("check", "w-5 h-5 flex-shrink-0 mt-1", "color:#10B981;")}<span>${r.tc}</span></div>
      <div class="col-span-4 px-5 py-4 text-lg flex items-start gap-2" style="color:#6B7280;">${icon("x", "w-5 h-5 flex-shrink-0 mt-1", "color:#9CA3AF;")}<span>${r.pos}</span></div>
    </div>`).join("");

  const mobileCards = rows.map(r => `
    <div style="background:#fff;border-radius:14px;border:1px solid #E5E7EB;overflow:hidden;box-shadow:0 24px 48px -20px rgba(15,23,42,0.22), 0 10px 22px -12px rgba(15,23,42,0.14);">
      <div style="padding:10px 14px;background:#CBD3DB;font-size:18px;font-weight:700;color:#0F172A;">${r.criterion}</div>
      <div style="padding:12px 14px;display:flex;align-items:center;gap:10px;background:rgba(0,230,184,0.06);border-bottom:1px solid #F1F5F9;">
        <div style="display:inline-flex;align-items:center;justify-content:center;gap:6px;background:linear-gradient(135deg,#00BFFF,#00E6B8);color:#fff;font-size:16px;font-weight:700;padding:6px 12px;border-radius:999px;flex-shrink:0;min-width:130px;">${icon("sparkles", "", "width:16px;height:16px;")}TinyClean</div>
        <span style="font-size:18px;color:#065F46;line-height:1.5;flex:1;">${r.tc}</span>
      </div>
      <div style="padding:12px 14px;display:flex;align-items:center;gap:10px;">
        <div style="display:inline-flex;align-items:center;justify-content:center;gap:6px;background:#0F172A;color:#fff;font-size:16px;font-weight:700;padding:6px 12px;border-radius:999px;flex-shrink:0;min-width:130px;">${icon("x", "", "width:16px;height:16px;")}${tt.cmp_pos}</div>
        <span style="font-size:18px;color:#6B7280;line-height:1.5;flex:1;">${r.pos}</span>
      </div>
    </div>`).join("");

  return `
  <div>
    <div class="text-center mb-10">
      <h2 class="text-3xl md:text-4xl font-bold mb-4" style="color:#0B1220;">${gradTitle}</h2>
      <p class="text-lg" style="color:#6B7280;">${tt.cmp_sub}</p>
    </div>
    <div class="hidden md:block rounded-2xl overflow-hidden max-w-6xl mx-auto" style="border:1px solid #E5E7EB;background:#fff;box-shadow:0 20px 50px -20px rgba(15,23,42,0.18), 0 8px 24px -12px rgba(15,23,42,0.1);">
      <div class="grid grid-cols-12" style="color:#fff;">
        <div class="col-span-4 px-5 py-4 text-lg font-bold" style="background:#CBD3DB;color:#0F172A;">${tt.cmp_criterion}</div>
        <div class="col-span-4 px-5 py-4 text-lg font-bold text-center inline-flex items-center justify-center gap-1.5" style="background: linear-gradient(135deg,#00BFFF,#00E6B8);">${icon("sparkles", "w-5 h-5")}TinyClean</div>
        <div class="col-span-4 px-5 py-4 text-lg font-bold text-center" style="background:#0F172A;">${tt.cmp_pos}</div>
      </div>
      ${desktopRows}
    </div>
    <div class="md:hidden max-w-md mx-auto flex flex-col gap-6">${mobileCards}</div>
  </div>`;
}

/* ============ PRICING ============ */
function renderPricingSection(tt) {
  return `
  <section id="pricing" class="py-16 lg:py-24" style="background: linear-gradient(180deg,#fff,#F9FAFB);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-8">
        <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">${tt.pricing_title}</h2>
        <p class="text-lg text-gray-500 max-w-2xl mx-auto">${tt.pricing_sub}</p>
      </div>
      ${renderPricingCards(tt)}
    </div>
  </section>`;
}

function renderPricingCards(tt) {
  const term = state.billing === "yearly" ? "yearly" : "sixM";
  const activeStyle = "background: linear-gradient(135deg,#00BFFF,#66FFDD); color:#fff; box-shadow: 0 4px 12px rgba(0,191,255,0.3);";
  const inactiveStyle = "color:#6B7280; background:transparent;";
  const LANDING_DUR = [
    { v: "sixM", label: "Gói 6 tháng", savings: 0 },
    { v: "yearly", label: "Gói 1 năm", savings: 360000 },
  ];
  const tabs = LANDING_DUR.map(d => `
    <button data-action="set-billing" data-billing="${d.v}" class="px-6 py-2 rounded-xl transition-all flex flex-col items-center whitespace-nowrap" style="min-width:160px;${term === d.v ? activeStyle : inactiveStyle}">
      <span class="text-lg font-semibold leading-tight">${d.label}</span>
      ${d.savings > 0
        ? `<span class="text-xs font-bold mt-1 px-2 py-0.5 rounded" style="${term === d.v ? "background:#fff;color:#059669;" : "background:#DCFCE7;color:#166534;"}">Tiết kiệm ${Math.round(d.savings / 1000)}K</span>`
        : `<span class="text-xs font-bold mt-1 px-2 py-0.5 rounded" style="${term === d.v ? "background:#fff;color:#0369A1;" : "background:#E0F2FE;color:#075985;"}">Linh hoạt</span>`}
    </button>`).join("");

  return `
  <div>
    <div class="sticky z-40 flex justify-center mb-10" style="top: 80px;">
      <div class="inline-flex items-center p-1.5 rounded-2xl shadow-lg border border-gray-200 bg-white">${tabs}</div>
    </div>
    ${renderPlansGrid(tt, term)}
  </div>`;
}

function renderPlansGrid(tt, term) {
  const priceKey = term === "yearly" ? "yearly" : "sixM";
  const noteKey = priceKey + "Note";
  const list = plans().map(plan => {
    const perDay = term === "yearly" ? "4K" : "5K";
    const showBanner = !plan.isFree && !plan.isCustom;
    return `
    <div class="relative bg-white rounded-3xl p-8 shadow-xl border-2 transition-all hover:scale-[1.02] hover:shadow-2xl flex flex-col h-full ${plan.popular ? "" : "border-gray-200"}" ${plan.popular ? `style="border:2px solid ${plan.accent};box-shadow:0 20px 40px -15px rgba(168,85,247,0.3);"` : ""}>
      ${plan.popular ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white" style="background: ${plan.color}">${tt.pr_popular}</div>` : ""}
      <div class="flex items-center gap-4 mb-5">
        <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl flex-shrink-0" style="background: ${plan.color}">${icon(plan.icon, "w-7 h-7 text-white")}</div>
        <div class="min-w-0">
          <h3 class="text-2xl font-bold text-gray-900 leading-tight">${plan.title}</h3>
          <p class="text-base text-gray-500 mt-1">${plan.subtitle}</p>
        </div>
      </div>
      <p class="text-base text-gray-600 mb-5">${plan.desc}</p>
      <div class="mb-5 pb-5 border-b border-gray-200">
        <div class="flex items-baseline gap-2 flex-wrap">
          <span class="text-3xl font-bold whitespace-nowrap" style="color:${plan.accent}">${plan[priceKey]}</span>
          ${plan[noteKey] ? `<span class="text-gray-500 text-base">${plan[noteKey]}</span>` : ""}
        </div>
        ${showBanner ? `
        <div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg, ${plan.accent}14, ${plan.accent}0A);border:1px solid ${plan.accent}40;box-shadow:inset 0 0 20px ${plan.accent}14;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:14px;font-weight:600;color:${plan.accent}">${tt.pr_banner_l1}</div>
              <div style="font-size:14px;color:${plan.accent};opacity:0.85;margin-top:2px;">${tt.pr_banner_l2}</div>
            </div>
            <div style="text-align:right;">
              <span style="font-size:24px;font-weight:800;background-image:${plan.color};-webkit-background-clip:text;background-clip:text;color:transparent;">${perDay}</span>
              <span style="font-size:14px;color:${plan.accent};opacity:0.85;">${tt.pr_per_day}</span>
            </div>
          </div>
        </div>` : ""}
      </div>
      <div class="space-y-2.5 mb-6">
        ${(plan.benefits || []).map(b => `<div class="flex items-start gap-2.5">${icon("check", "w-5 h-5 flex-shrink-0 mt-0.5", `color:${plan.accent}`)}<span class="text-gray-700 text-lg">${b}</span></div>`).join("")}
      </div>
      <button class="w-full py-3 rounded-xl font-semibold text-white transition-all hover:brightness-110 hover:scale-[1.03] mt-auto" style="background: ${plan.color}">${plan.isCustom ? tt.pr_btn_contact : tt.pr_btn_start}</button>
    </div>`;
  }).join("");
  return `<div class="grid md:grid-cols-3 gap-6">${list}</div>`;
}

function renderSocialProof(tt) {
  return `
  <section id="social-proof" class="py-16 lg:py-24" style="background: rgba(220,225,235,0.3);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-12"><h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">${tt.sp_title}</h2></div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div class="rounded-2xl p-8 text-center shadow-xl text-white" style="background:#00BFFF;"><div class="text-4xl lg:text-5xl font-bold mb-2">50+</div><div class="opacity-90">${tt.sp_stat1}</div></div>
        <div class="rounded-2xl p-8 text-center shadow-xl" style="background:#00E6B8; color:#0B1220;"><div class="text-4xl lg:text-5xl font-bold mb-2">5K+</div><div class="opacity-90">${tt.sp_stat2}</div></div>
        <div class="rounded-2xl p-8 text-center shadow-xl text-white" style="background:#9584FF;"><div class="text-4xl lg:text-5xl font-bold mb-2">98%</div><div class="opacity-90">${tt.sp_stat3}</div></div>
      </div>
      <div class="flex flex-wrap justify-center gap-8 mb-16">
        <div class="bg-white rounded-lg px-6 py-3 text-gray-500 font-medium border border-gray-200">Tiệm Giặt ABC</div>
        <div class="bg-white rounded-lg px-6 py-3 text-gray-500 font-medium border border-gray-200">Giặt Là Sạch</div>
        <div class="bg-white rounded-lg px-6 py-3 text-gray-500 font-medium border border-gray-200">CleanMax</div>
        <div class="bg-white rounded-lg px-6 py-3 text-gray-500 font-medium border border-gray-200">Fresh Laundry</div>
        <div class="bg-white rounded-lg px-6 py-3 text-gray-500 font-medium border border-gray-200">QuickWash</div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="bg-white rounded-2xl p-8 shadow-xl border border-gray-200">
          <div class="flex gap-1 mb-4">${icon("star", "w-5 h-5 text-yellow-500", "fill:currentColor;").repeat(5)}</div>
          <p class="text-gray-900 text-lg mb-6 leading-relaxed">"${tt.sp_q1}"</p>
          <div class="flex items-center gap-4">
            <img src="https://i.pravatar.cc/100?img=11" alt="Anh Minh" class="w-14 h-14 rounded-full object-cover">
            <div><div class="font-bold text-gray-900">${tt.sp_n1}</div><div class="text-gray-500 text-base">${tt.sp_r1}</div></div>
          </div>
        </div>
        <div class="bg-white rounded-2xl p-8 shadow-xl border border-gray-200">
          <div class="flex gap-1 mb-4">${icon("star", "w-5 h-5 text-yellow-500", "fill:currentColor;").repeat(5)}</div>
          <p class="text-gray-900 text-lg mb-6 leading-relaxed">"${tt.sp_q2}"</p>
          <div class="flex items-center gap-4">
            <img src="https://i.pravatar.cc/100?img=5" alt="Chị Lan" class="w-14 h-14 rounded-full object-cover">
            <div><div class="font-bold text-gray-900">${tt.sp_n2}</div><div class="text-gray-500 text-base">${tt.sp_r2}</div></div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function renderFinalCTA(tt) {
  return `
  <section class="relative py-20 lg:py-28 overflow-hidden">
    <div class="absolute inset-0 bg-cover bg-center" style="background-image: url('https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=1920&h=800&fit=crop');"></div>
    <div class="absolute inset-0" style="background: linear-gradient(to right, rgba(11,18,32,0.95), rgba(11,18,32,0.9), rgba(11,18,32,0.8));"></div>
    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="max-w-3xl mx-auto text-center space-y-8">
        <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-white">${tt.final_title}</h2>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <button class="btn-electric text-lg px-8 py-3 rounded-xl font-medium inline-flex items-center justify-center">${tt.final_try}</button>
          <button class="btn-lift border-2 px-8 py-3 text-lg font-semibold rounded-xl hover:bg-[#00E6B8]/10" style="border-color:#00E6B8;color:#00E6B8;">${tt.final_demo}</button>
        </div>
      </div>
    </div>
  </section>`;
}

function renderFAQSection(tt) {
  return `
  <section class="py-16 lg:py-24" style="background: rgba(220,225,235,0.3);">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="max-w-3xl mx-auto">
        <div class="text-center mb-12"><h2 class="text-3xl md:text-4xl font-bold text-gray-900 mb-4">${tt.faq_title}</h2></div>
        ${renderFAQBlock()}
      </div>
    </div>
  </section>`;
}

function renderFAQBlock() {
  const faqs = FAQS[state.lang] || FAQS.vn;
  return `
  <div class="space-y-4">
    ${faqs.map((f, i) => {
      const open = state.openFaq === i;
      return `
      <div class="bg-white rounded-xl border border-gray-200 px-6 ${open ? "shadow-lg" : ""}">
        <button data-action="toggle-faq" data-index="${i}" class="flex items-center justify-between w-full text-left text-lg font-medium text-gray-900 py-6">
          <span>${f.q}</span>
          ${icon("chevron-down", `w-5 h-5 transition-transform ${open ? "rotate-180" : ""}`)}
        </button>
        ${open ? `<div class="text-gray-500 text-base pb-6 leading-relaxed">${f.a}</div>` : ""}
      </div>`;
    }).join("")}
  </div>`;
}

function renderFooter(tt) {
  return `
  <footer class="text-white py-16" style="background:#0B1220;">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div class="space-y-4">
          <div class="flex items-center gap-2">
            <div class="bg-cyan-500/20 rounded-lg p-2">${icon("shirt", "w-6 h-6", "color:#00BFFF;")}</div>
            <span class="text-xl font-bold">TinyLaundry</span>
          </div>
          <p class="text-white/70">${tt.foot_tag}</p>
          <div class="flex gap-4">
            <a href="#" aria-label="Facebook" class="bg-white/10 hover:bg-cyan-500 p-2 rounded-full transition-colors"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5"><path d="M13 22V13h3l1-4h-4V6.5c0-1 .5-2 2-2h2V1s-1.8-.3-3.5-.3C10 .7 8 3 8 5.8V9H5v4h3v9h5z"/></svg></a>
            <a href="#" aria-label="Zalo" class="bg-white/10 hover:bg-cyan-500 p-2 rounded-full transition-colors">${icon("message-circle", "w-5 h-5")}</a>
            <a href="#" aria-label="Email" class="bg-white/10 hover:bg-cyan-500 p-2 rounded-full transition-colors">${icon("mail", "w-5 h-5")}</a>
          </div>
        </div>
        <div>
          <h4 class="font-semibold mb-4">${tt.foot_product}</h4>
          <ul class="space-y-3">
            <li><a href="#features" class="text-white/70 hover:text-cyan-400">${tt.nav_features}</a></li>
            <li><a href="#pricing" class="text-white/70 hover:text-cyan-400">${tt.nav_pricing}</a></li>
            <li><a href="#" class="text-white/70 hover:text-cyan-400">${tt.foot_demo}</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold mb-4">${tt.foot_company}</h4>
          <ul class="space-y-3">
            <li><a href="#" class="text-white/70 hover:text-cyan-400">${tt.foot_about}</a></li>
            <li><a href="#" class="text-white/70 hover:text-cyan-400">${tt.foot_blog}</a></li>
            <li><a href="#" class="text-white/70 hover:text-cyan-400">${tt.foot_contact}</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold mb-4">${tt.foot_support}</h4>
          <ul class="space-y-3">
            <li><a href="#" class="text-white/70 hover:text-cyan-400">${tt.foot_docs}</a></li>
            <li><a href="#" class="text-white/70 hover:text-cyan-400">${tt.foot_faq}</a></li>
            <li><a href="tel:1900xxxx" class="text-white/70 hover:text-cyan-400">${tt.foot_hotline}</a></li>
          </ul>
        </div>
      </div>
      <div class="border-t border-white/10 pt-8 text-center text-white/50">© 2024 TinyLaundry. All rights reserved.</div>
    </div>
  </footer>`;
}

/* ============ UPGRADE FLOW ============ */
function renderUpgrade() {
  const tt = t();
  const priceInfo = PRICE_MAP[state.up_billingDuration];
  const total = priceInfo.total;
  const showProgress = state.up_screen !== "entry" && state.up_screen !== "otp";
  return `
  <div class="min-h-screen bg-white">
    <header class="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex h-16 items-center justify-between">
          <div class="flex items-center space-x-2 cursor-pointer" data-action="go-home">
            <img src="assets/tinyclean-logo.png" alt="TinyClean" class="h-8 w-8 object-contain">
            <span class="text-xl font-bold text-gradient">TinyClean</span>
          </div>
          ${renderLangToggle()}
        </div>
      </div>
    </header>
    ${showProgress ? renderStepProgress(state.up_screen === "step1" ? 1 : state.up_screen === "step2" ? 2 : 3, state.up_screen === "step3") : ""}
    <main class="pt-4 pb-16">
      ${state.up_screen === "entry" ? renderEntry(tt) : ""}
      ${state.up_screen === "otp" ? renderOtp(tt) : ""}
      ${state.up_screen === "step1" ? renderStep1(tt, total) : ""}
      ${state.up_screen === "step2" ? renderStep2(tt, total) : ""}
      ${state.up_screen === "step3" ? renderStep3(tt) : ""}
    </main>
  </div>`;
}

function renderStepProgress(current, allDone) {
  const up = t().up;
  const steps = [{ label: up.step1 }, { label: up.step2 }, { label: up.step3 }];
  return `
  <div class="bg-white">
    <div class="max-w-[560px] mx-auto px-4 py-4">
      <div class="flex items-start">
        ${steps.map((step, i) => {
          const stepNum = i + 1;
          const isDone = allDone || stepNum < current;
          const isActive = !allDone && stepNum === current;
          const connectorDone = i < current || allDone;
          return `
          ${i > 0 ? `<div class="flex-1" style="margin-top:15px;"><div class="h-0.5 rounded" style="background:${connectorDone ? "#00C8CA" : "#E5E7EB"};"></div></div>` : ""}
          <div class="flex flex-col items-center gap-1 flex-shrink-0">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold" style="background:${isDone || isActive ? "#00C8CA" : "white"};border:${isDone || isActive ? "none" : "2px solid #D1D5DB"};color:${isDone || isActive ? "white" : "#9CA3AF"};">
              ${isDone ? icon("check", "w-4 h-4") : stepNum}
            </div>
            <span class="text-xs whitespace-nowrap" style="color:${isDone || isActive ? "#00C8CA" : "#9CA3AF"};font-weight:${isActive ? 600 : 400};font-size:14px;">${step.label}</span>
          </div>`;
        }).join("")}
      </div>
    </div>
  </div>`;
}

function renderEntry(tt) {
  const up = tt.up;
  return `
  <div class="flex items-center justify-center px-4" style="min-height: calc(100vh - 200px);">
    <div class="w-full max-w-[440px] bg-white rounded-2xl border p-8" style="border-color:#E5E7EB;">
      <div class="flex justify-center mb-3"><img src="assets/tinyclean-logo.png" alt="TinyClean" class="h-16 w-16 object-contain"></div>
      <h1 class="text-center text-[22px] font-semibold mb-2" style="color:#1A1A1A;">${up.entry_title}</h1>
      <p class="text-center text-sm mb-6" style="color:#6B7280;">${up.entry_sub}</p>
      <form id="entry-form" class="space-y-3">
        <div>
          <input id="up-phone-input" type="tel" value="${escapeAttr(state.up_lastInput)}" placeholder="${escapeAttr(up.entry_placeholder)}" class="w-full px-4 py-3 rounded-lg border text-sm outline-none" style="border-color:${state.up_error ? "#EF4444" : "#E5E7EB"};color:#1A1A1A;">
          ${state.up_error ? `<div class="mt-2 flex items-center gap-1.5 text-xs" style="color:#EF4444;">${icon("alert-circle", "h-3.5 w-3.5")}<span>${state.up_error}</span></div>` : ""}
        </div>
        <button type="submit" class="w-full py-3 rounded-lg text-sm font-medium text-white transition-all hover:brightness-110" style="background: linear-gradient(90deg, #00D4FF, #00C8CA, #00E6B8);">${up.entry_btn}</button>
      </form>
    </div>
  </div>`;
}

function renderOtp(tt) {
  const up = tt.up;
  const phone = state.up_account ? state.up_account.phone : "";
  const masked = phone ? phone.slice(0, 3) + "***" + phone.slice(-3) : "";
  const otpBoxes = [0, 1, 2, 3, 4, 5].map(i => `<input data-otp="${i}" type="text" inputmode="numeric" maxlength="1" class="w-11 h-12 text-center text-lg font-semibold rounded-lg border outline-none" style="border-color:${state.up_otpError ? "#EF4444" : "#E5E7EB"};color:#1A1A1A;">`).join("");
  return `
  <div class="flex items-center justify-center px-4" style="min-height: calc(100vh - 200px);">
    <div class="w-full max-w-[440px] bg-white rounded-2xl border p-8" style="border-color:#E5E7EB;">
      <button data-action="up-goto-entry" class="flex items-center gap-1 text-xs mb-4 hover:opacity-70" style="color:#6B7280;">${icon("arrow-left", "h-3.5 w-3.5")}${up.back}</button>
      <div class="flex justify-center mb-3"><img src="assets/tinyclean-logo.png" alt="TinyClean" class="h-16 w-16 object-contain"></div>
      <h1 class="text-center text-[22px] font-semibold mb-2" style="color:#1A1A1A;">${up.otp_title}</h1>
      <p class="text-center text-sm mb-1" style="color:#6B7280;">${up.otp_sub}</p>
      <p class="text-center text-sm font-medium mb-6" style="color:#1A1A1A;">${masked}</p>
      <p class="text-center text-xs mb-2" style="color:#9CA3AF;">${up.otp_mock}</p>
      <div class="mx-auto" style="width:304px;">
        <div class="flex justify-between mb-3">${otpBoxes}</div>
        ${state.up_otpError ? `<p class="text-center text-xs mb-3" style="color:#EF4444;">${state.up_otpError}</p>` : ""}
      </div>
      <p class="text-center text-xs mt-4" style="color:#6B7280;">
        ${up.otp_noreceive}
        ${state.up_otpSeconds > 0
          ? `<span id="otp-resend-text">${up.otp_resend_in}${state.up_otpSeconds}${up.otp_resend_suffix}</span>`
          : `<button data-action="up-otp-resend" class="font-medium hover:underline" style="color:#00C8CA;">${up.otp_resend}</button>`}
      </p>
    </div>
  </div>`;
}

function renderStep1(tt, total) {
  const up = tt.up;
  const acc = state.up_account;
  const isFreePlan = acc.currentPlan === "Gói Khởi Nghiệp";
  const selD = PRICE_MAP[state.up_billingDuration];
  const perDayMap = { "6m": "5K", "12m": "4K" };
  const DURATIONS = [
    { v: "6m", label: up.dur_6m, savings: 0 },
    { v: "12m", label: up.dur_12m, savings: 360000 },
  ];
  const landingTermKey = state.up_billingDuration === "12m" ? "yearly" : "sixM";
  const landingPlans = plans();
  const chainPriceMain = landingPlans[1][landingTermKey];
  const chainPriceNote = landingPlans[1][landingTermKey + "Note"];

  const BENEFITS_STARTER = tt.pr_plans[0].benefits;
  const BENEFITS_GROWTH = tt.pr_plans[1].benefits;
  const BENEFITS_ENTERPRISE = tt.pr_plans[2].benefits;

  const tiers = [
    { id: "small", icon: "store", title: up.tier_starter, subtitle: up.tier_starter_sub, accent: "#00BFFF", color: "linear-gradient(135deg,#3B82F6,#06B6D4)", priceMain: up.price_free, priceNote: "", benefits: BENEFITS_STARTER, tstate: isFreePlan ? "current" : "downgrade" },
    { id: "chain", icon: "building-2", title: up.tier_growth, subtitle: up.tier_growth_sub, accent: "#A855F7", color: "linear-gradient(135deg,#A855F7,#EC4899)", priceMain: chainPriceMain, priceNote: chainPriceNote, benefits: BENEFITS_GROWTH, tstate: "upgrade", popular: true, perDay: perDayMap[state.up_billingDuration] },
    { id: "enterprise", icon: "briefcase", title: up.tier_enterprise, subtitle: up.tier_enterprise_sub, accent: "#F97316", color: "linear-gradient(135deg,#F97316,#EF4444)", priceMain: up.price_contact, priceNote: up.price_custom_note, benefits: BENEFITS_ENTERPRISE, tstate: "contact" },
  ];

  const durTabs = DURATIONS.map(d => `
    <button data-action="up-set-duration" data-duration="${d.v}" class="flex-1 md:flex-none md:min-w-[160px] px-6 py-2 rounded-xl transition-all flex flex-col items-center whitespace-nowrap" style="${d.v === state.up_billingDuration ? "background: linear-gradient(135deg,#00BFFF,#66FFDD);color:#fff;box-shadow:0 4px 12px rgba(0,191,255,0.3);" : "color:#6B7280;background:transparent;"}">
      <span class="text-sm font-semibold leading-tight">${d.label}</span>
      ${d.savings > 0
        ? `<span class="text-xs font-bold mt-1 px-2 py-0.5 rounded" style="${d.v === state.up_billingDuration ? "background:#fff;color:#059669;" : "background:#DCFCE7;color:#166534;"}">${up.save_prefix}${Math.round(d.savings / 1000)}K</span>`
        : `<span class="text-xs font-bold mt-1 px-2 py-0.5 rounded" style="${d.v === state.up_billingDuration ? "background:#fff;color:#0369A1;" : "background:#E0F2FE;color:#075985;"}">${up.flexible}</span>`}
    </button>`).join("");

  const tierCards = tiers.map(tier => {
    const isUpgrade = tier.tstate === "upgrade";
    const isCurrent = tier.tstate === "current";
    const isDown = tier.tstate === "downgrade";
    const disabled = isCurrent || isDown;
    const btnLabel = isCurrent ? up.btn_current : (isDown ? up.btn_lower : (isUpgrade ? up.btn_upgrade + fmt(selD.total) : up.btn_contact));
    return `
    <div class="relative bg-white rounded-3xl p-6 shadow-xl border-2 flex flex-col h-full" style="${isUpgrade ? `border:2px solid ${tier.accent};box-shadow:0 20px 40px -15px rgba(168,85,247,0.3);` : `border-color:#E5E7EB;opacity:${isCurrent || isDown ? 0.92 : 1};`}">
      ${isCurrent ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white" style="background:#6B7280;">${up.current_badge}</div>` : ""}
      ${tier.popular ? `<div class="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold text-white" style="background: ${tier.color}">${up.popular}</div>` : ""}
      <div class="flex items-center gap-4 mb-5">
        <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl flex-shrink-0" style="background: ${tier.color}">${icon(tier.icon, "w-7 h-7 text-white")}</div>
        <div class="min-w-0">
          <h3 class="text-xl font-bold leading-tight" style="color:#111827;">${tier.title}</h3>
          <p class="text-xs mt-1" style="color:#6B7280;">${tier.subtitle}</p>
        </div>
      </div>
      <div class="mb-5 pb-5 border-b" style="border-color:#E5E7EB;">
        <div class="flex items-baseline gap-2 flex-wrap">
          <span class="text-3xl font-bold whitespace-nowrap" style="color:${tier.accent}">${tier.priceMain}</span>
          <span class="text-sm" style="color:#6B7280;">${tier.priceNote}</span>
        </div>
        ${tier.perDay ? `
        <div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg, ${tier.accent}14, ${tier.accent}0A);border:1px solid ${tier.accent}40;box-shadow:inset 0 0 20px ${tier.accent}14;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div>
              <div style="font-size:12px;font-weight:600;color:${tier.accent}">${up.banner_l1}</div>
              <div style="font-size:11px;color:${tier.accent};opacity:0.85;margin-top:2px;">${up.banner_l2}</div>
            </div>
            <div style="text-align:right;">
              <span style="font-size:24px;font-weight:800;background-image:${tier.color};-webkit-background-clip:text;background-clip:text;color:transparent;">${tier.perDay}</span>
              <span style="font-size:11px;color:${tier.accent};opacity:0.85;">${up.per_day}</span>
            </div>
          </div>
        </div>` : ""}
      </div>
      <div class="flex-1 space-y-2.5 mb-6">
        ${tier.benefits.map(b => `<div class="flex items-start gap-2.5">${icon("check", "w-5 h-5 flex-shrink-0 mt-0.5", `color:${tier.accent}`)}<span class="text-sm" style="color:#374151;">${b}</span></div>`).join("")}
      </div>
      <button ${isUpgrade ? `data-action="up-goto-step2"` : ""} ${disabled ? "disabled" : ""} class="w-full py-3 rounded-xl font-semibold transition-all hover:brightness-110 mt-auto" style="background:${disabled ? "#F3F4F6" : (isUpgrade ? tier.color : "#fff")};color:${disabled ? "#9CA3AF" : (isUpgrade ? "#fff" : tier.accent)};border:${isUpgrade || disabled ? "none" : "1.5px solid " + tier.accent};cursor:${disabled ? "default" : "pointer"};">${btnLabel}</button>
    </div>`;
  }).join("");

  return `
  <div class="max-w-[1200px] mx-auto px-4">
    <div class="rounded-3xl overflow-hidden" style="background:#F9FAFB;border:1px solid #E5E7EB;">
      ${(() => {
        const avatarBlock = `
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0" style="background: linear-gradient(135deg, #00BFFF, #00E6B8);">TG</div>
            <div class="min-w-0">
              <div class="text-sm font-semibold" style="color:#111827;">
                <span class="truncate">${acc.shopName}</span>
                <span class="text-xs font-normal ml-1.5 hidden md:inline" style="color:#9CA3AF;">${acc.email}</span>
              </div>
              <div class="text-xs" style="color:#6B7280;">${up.current_plan}<span style="color:#374151;font-weight:600;">${acc.currentPlan}</span></div>
            </div>
          </div>`;
        const badge = !isFreePlan ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap" style="background:#DCFCE7;color:#166534;">${icon("gift", "w-3.5 h-3.5")}+${acc.daysLeft} ${up.bonus_days}</span>` : "";
        const notYouBtn = `<button data-action="up-goto-entry" class="text-[11px] hover:underline flex-shrink-0" style="color:#9CA3AF;">${up.not_you}</button>`;
        return `
        <div style="background:#fff;border-bottom:1px solid #E5E7EB;">
          <div class="hidden sm:flex sm:items-center justify-between px-6 py-4 gap-3">
            ${avatarBlock}
            <div class="flex items-center gap-3 flex-shrink-0">${badge}${notYouBtn}</div>
          </div>
          <div class="sm:hidden px-6 py-4 space-y-2">
            <div class="flex items-center justify-between gap-3">
              ${avatarBlock}
              ${notYouBtn}
            </div>
            ${badge}
          </div>
        </div>`;
      })()}
      <div class="px-6 py-8">
        <div class="text-center mb-6">
          <h1 class="text-2xl md:text-3xl font-bold mb-1" style="color:#111827;">${up.pick_duration}</h1>
          <p class="text-sm" style="color:#6B7280;">${up.pick_duration_sub}</p>
        </div>
        <div class="flex justify-center mb-8">
          <div class="w-full md:w-auto flex md:inline-flex items-center p-1.5 rounded-2xl shadow-md border border-gray-200 bg-white">${durTabs}</div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch mb-6">${tierCards}</div>
      </div>
    </div>
  </div>`;
}

function renderStep2(tt, total) {
  const up = tt.up;
  const acc = state.up_account;
  const priceInfo = PRICE_MAP[state.up_billingDuration];
  const durationLabel = { "6m": up.dur_6m_lbl, "12m": up.dur_12m_lbl }[state.up_billingDuration];
  const promoActive = state.up_appliedPromo === "HUONGBA";
  const PROMO_DISCOUNT = 50000;
  const finalTotal = promoActive ? Math.max(0, total - PROMO_DISCOUNT) : total;

  const OPTS = [
    { v: "6m", label: up.dur_6m_lbl, total: 900000 },
    { v: "12m", label: up.dur_12m_lbl, total: 1440000 },
  ];
  const cur = OPTS.find(o => o.v === state.up_billingDuration) || OPTS[1];
  const dropdownOpen = !!state.up_planOpen;

  const dropdown = `
  <div class="relative w-full mb-1">
    <button data-action="up-toggle-plan-dropdown" class="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-white text-sm font-medium transition-colors" style="border:1px solid #D1D5DB;color:#1A1A1A;">
      <span>${up.plan_name_prefix}${cur.label})</span>
      ${icon(dropdownOpen ? "chevron-up" : "chevron-down", "w-4 h-4", "color:#6B7280;")}
    </button>
    ${dropdownOpen ? `
    <div class="absolute left-0 right-0 mt-1 rounded-lg bg-white z-10 overflow-hidden" style="border:1px solid #E5E7EB;box-shadow:0 8px 24px -8px rgba(0,0,0,0.15);">
      ${OPTS.map(o => {
        const isSel = o.v === state.up_billingDuration;
        return `
        <button data-action="up-select-plan" data-duration="${o.v}" class="w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-gray-50" style="color:${isSel ? "#00C8CA" : "#1A1A1A"};font-weight:${isSel ? 600 : 400};">
          <span class="inline-flex items-center gap-2">${up.plan_name_prefix}${o.label}) ${isSel ? icon("check", "w-4 h-4", "color:#00C8CA;") : ""}</span>
          <span style="color:#9CA3AF;font-size:13px;">${fmt(o.total)}</span>
        </button>`;
      }).join("")}
    </div>` : ""}
  </div>`;

  return `
  <div class="max-w-[920px] mx-auto px-4 pt-1 pb-8">
    <div class="flex flex-col md:flex-row gap-6">
      <div class="w-full md:w-[40%]">
        <div class="rounded-xl p-5" style="background:#F9FAFB;">
          <h3 class="font-semibold text-base mb-4" style="color:#1A1A1A;">${up.summary_title}</h3>
          <div class="flex items-center gap-3 mb-4">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold" style="background: linear-gradient(135deg, #00D4FF, #00C8CA);">TG</div>
            <div>
              <p class="text-sm font-medium" style="color:#1A1A1A;">${acc.shopName}</p>
              <p class="text-xs" style="color:#6B7280;">${acc.email}</p>
            </div>
          </div>
          <div class="h-px mb-4" style="background:#E5E7EB;"></div>
          <div class="space-y-2 text-sm">
            ${dropdown}
            <div class="flex justify-between" style="color:#9CA3AF;"><span>${durationLabel}</span><span style="color:#1A1A1A;">${fmt(priceInfo.total)}</span></div>
            ${promoActive ? `<div class="flex justify-between"><span style="color:#00C8CA;">${up.promo_label}</span><span style="color:#00C8CA;">−${fmt(PROMO_DISCOUNT)}</span></div>` : ""}
          </div>
          <div class="flex gap-2 mt-4">
            <input id="up-promo-input" value="${escapeAttr(state.up_promo)}" placeholder="${escapeAttr(up.promo_placeholder)}" class="flex-1 min-w-0 px-3 py-2 rounded-lg border text-sm outline-none" style="border-color:${promoActive ? "#00C8CA" : "#E5E7EB"};">
            <button data-action="up-apply-promo" class="shrink-0 px-3 py-2 rounded-lg border text-sm font-medium hover:bg-gray-50" style="border-color:#00C8CA;color:#00C8CA;">${up.promo_apply}</button>
          </div>
          <div class="h-px my-4" style="background:#E5E7EB;"></div>
          <div class="flex justify-between items-center">
            <span class="font-semibold" style="color:#1A1A1A;">${up.total}</span>
            <span class="text-xl font-bold" style="color:#00C8CA;">${fmt(finalTotal)}</span>
          </div>
          <button data-action="up-goto-step1" class="block mx-auto text-sm mt-4 hover:underline" style="color:#6B7280;">${up.back_edit}</button>
        </div>
      </div>
      <div class="w-full md:w-[60%]">
        <div class="rounded-xl border p-5" style="border-color:#E5E7EB;">
          <h3 class="font-semibold text-base mb-4" style="color:#1A1A1A;">${up.payment_title}</h3>
          <div class="rounded-lg p-4 text-sm space-y-3" style="background:#F0FDF9;border-left:3px solid #00C8CA;">
            <div class="flex flex-col items-center gap-2">
              <img src="${QR_MAP[state.up_billingDuration]}" alt="QR" class="w-48 h-auto rounded-lg">
              <a href="${QR_MAP[state.up_billingDuration]}" download="tinyclean-qr-bank.jpg" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium hover:bg-gray-50" style="border-color:#00C8CA;color:#00C8CA;">${icon("download", "w-3 h-3")}${up.download_qr}</a>
            </div>
            <div class="space-y-2">
              ${renderRow(up.row_bank, "Vietcombank")}
              ${renderRow(up.row_acc, "1017977422", true)}
              ${renderRow(up.row_name, "BUI THI THANH HUONG")}
              ${renderRow(up.row_note, acc.phone + up.transfer_note_suffix_prefix + priceInfo.months + up.transfer_note_suffix_end, true)}
            </div>
            <p class="text-xs pt-1" style="color:#6B7280;">${up.payment_note}</p>
          </div>
          <button data-action="up-goto-step3" class="w-full py-3 rounded-lg text-sm font-medium text-white mt-6 transition-all hover:brightness-110" style="background: linear-gradient(90deg, #00D4FF, #00C8CA, #00E6B8);">${up.confirm_btn_prefix}${fmt(finalTotal)}${up.confirm_btn_suffix}</button>
          <p class="text-xs text-center mt-3" style="color:#9CA3AF;">${up.agree}<a href="#" class="hover:underline" style="color:#00C8CA;">${up.terms}</a></p>
        </div>
      </div>
    </div>
  </div>`;
}

function renderRow(label, value, copyable) {
  return `
  <div class="flex items-center gap-2 flex-wrap">
    <span style="color:#6B7280;">${label}:</span>
    <span class="font-medium" style="color:#1A1A1A;">${value}</span>
    ${copyable ? `<button data-action="up-copy" data-value="${escapeAttr(value)}" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium hover:bg-gray-50" style="border-color:#00C8CA;color:#00C8CA;">${icon("copy", "w-3 h-3")}${t().up.copy}</button>` : ""}
  </div>`;
}

function renderStep3(tt) {
  const up = tt.up;
  return `
  <div class="flex items-center justify-center px-4" style="min-height: calc(100vh - 240px);">
    <div class="w-full max-w-[480px] text-center">
      <div class="flex justify-center mb-6">
        <div style="width:72px;height:72px;border-radius:50%;background:#F0FDF9;display:flex;align-items:center;justify-content:center;border:3px solid #00C8CA;">${icon("check", "", "width:40px;height:40px;color:#00C8CA;")}</div>
      </div>
      <h1 class="text-2xl font-bold mb-2" style="color:#1A1A1A;">${up.thanks_title}</h1>
      <p class="text-sm mb-6" style="color:#6B7280;">${up.thanks_sub}</p>
    </div>
  </div>`;
}

/* ============ EVENT HANDLING ============ */
function validatePhone(input) {
  const digits = input.replace(/\D/g, "");
  if (!/^0\d{9}$/.test(digits) && !/^84\d{9}$/.test(digits)) return "invalid";
  if (!ACCOUNTS[input.trim()]) return "notfound";
  return null;
}

document.addEventListener("submit", (e) => {
  if (e.target && e.target.id === "entry-form") {
    e.preventDefault();
    const input = document.getElementById("up-phone-input");
    const val = input ? input.value : "";
    const err = validatePhone(val);
    const up = t().up;
    if (err === "invalid") { setState({ up_error: up.err_invalid, up_lastInput: val }); return; }
    if (err === "notfound") { setState({ up_error: up.err_notfound, up_lastInput: val }); return; }
    setState({ up_error: null, up_lastInput: val, up_account: ACCOUNTS[val.trim()], up_screen: "otp", up_otpSeconds: 30, up_otpError: null });
  }
});

document.addEventListener("input", (e) => {
  const target = e.target;
  if (target.matches && target.matches("input[data-otp]")) {
    const idx = Number(target.getAttribute("data-otp"));
    const v = target.value.replace(/\D/g, "").slice(-1);
    target.value = v;
    if (v && idx < 5) {
      const next = document.querySelector(`[data-otp="${idx + 1}"]`);
      if (next) next.focus();
    }
    if (v && idx === 5) {
      const boxes = document.querySelectorAll("input[data-otp]");
      const code = Array.from(boxes).map(b => b.value).join("");
      if (code === "123456") {
        setState({ up_screen: "step1", up_otpError: null });
      } else {
        setState({ up_otpError: t().up.otp_err });
        setTimeout(() => {
          const first = document.querySelector('[data-otp="0"]');
          if (first) first.focus();
        }, 0);
      }
    }
  }
});

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.getAttribute("data-action");

  switch (action) {
    case "go-home":
      e.preventDefault();
      location.hash = "#/";
      setState({ route: "landing" });
      break;
    case "go-upgrade":
      e.preventDefault();
      location.hash = "#/upgrade";
      setState({ route: "upgrade", up_screen: "entry" });
      break;
    case "go-upgrade-mobile":
      e.preventDefault();
      location.hash = "#/upgrade";
      setState({ route: "upgrade", up_screen: "entry", mobileOpen: false });
      break;
    case "toggle-mobile":
      setState({ mobileOpen: !state.mobileOpen });
      break;
    case "close-mobile":
      setState({ mobileOpen: false });
      break;
    case "set-lang":
      setState({ lang: el.getAttribute("data-lang") });
      break;
    case "select-feature":
      setState({ activeFeature: Number(el.getAttribute("data-index")), autoPlay: false });
      break;
    case "feature-prev": {
      const f = FEATURES_LIST[state.activeFeature];
      const cur = state.featureImageIndex[state.activeFeature] || 0;
      setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [state.activeFeature]: Math.max(0, cur - 1) }), autoPlay: false });
      break;
    }
    case "feature-next": {
      const f = FEATURES_LIST[state.activeFeature];
      const cur = state.featureImageIndex[state.activeFeature] || 0;
      setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [state.activeFeature]: Math.min(f.images.length - 1, cur + 1) }), autoPlay: false });
      break;
    }
    case "feature-dot":
      setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [state.activeFeature]: Number(el.getAttribute("data-img")) }), autoPlay: false });
      break;
    case "toggle-mobile-feature": {
      const idx = Number(el.getAttribute("data-index"));
      setState({ expandedMobile: state.expandedMobile === idx ? null : idx });
      break;
    }
    case "mobile-feature-prev": {
      const idx = Number(el.getAttribute("data-index"));
      const cur = state.featureImageIndex[idx] || 0;
      setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [idx]: Math.max(0, cur - 1) }) });
      break;
    }
    case "mobile-feature-next": {
      const idx = Number(el.getAttribute("data-index"));
      const cur = state.featureImageIndex[idx] || 0;
      const max = FEATURES_LIST[idx].images.length - 1;
      setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [idx]: Math.min(max, cur + 1) }) });
      break;
    }
    case "mobile-feature-dot": {
      const idx = Number(el.getAttribute("data-index"));
      setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [idx]: Number(el.getAttribute("data-img")) }) });
      break;
    }
    case "toggle-faq": {
      const idx = Number(el.getAttribute("data-index"));
      setState({ openFaq: state.openFaq === idx ? null : idx });
      break;
    }
    case "set-billing":
      setState({ billing: el.getAttribute("data-billing") });
      break;

    /* upgrade flow */
    case "up-goto-entry":
      setState({ up_screen: "entry" });
      break;
    case "up-otp-resend":
      setState({ up_otpSeconds: 30, up_otpError: null });
      setTimeout(() => {
        document.querySelectorAll("input[data-otp]").forEach(b => { b.value = ""; });
        const first = document.querySelector('[data-otp="0"]');
        if (first) first.focus();
      }, 0);
      break;
    case "up-set-duration":
      setState({ up_billingDuration: el.getAttribute("data-duration") });
      break;
    case "up-goto-step2":
      setState({ up_screen: "step2" });
      break;
    case "up-goto-step1":
      setState({ up_screen: "step1" });
      break;
    case "up-goto-step3":
      setState({ up_screen: "step3" });
      break;
    case "up-toggle-plan-dropdown":
      setState({ up_planOpen: !state.up_planOpen });
      break;
    case "up-select-plan":
      setState({ up_billingDuration: el.getAttribute("data-duration"), up_planOpen: false, up_appliedPromo: null });
      break;
    case "up-apply-promo": {
      const input = document.getElementById("up-promo-input");
      const val = input ? input.value : "";
      if (val.trim().toUpperCase() === "HUONGBA") {
        setState({ up_promo: val, up_appliedPromo: "HUONGBA" });
      } else {
        setState({ up_promo: val });
      }
      break;
    }
    case "up-copy": {
      const val = el.getAttribute("data-value");
      if (navigator.clipboard) navigator.clipboard.writeText(val);
      break;
    }
  }
});

/* Swipe for mobile feature phone mockup */
document.addEventListener("touchstart", (e) => {
  const el = e.target.closest("[data-swipe]");
  if (!el) return;
  touchStartX = e.touches[0].clientX;
  touchEndX = touchStartX;
}, { passive: true });

document.addEventListener("touchmove", (e) => {
  const el = e.target.closest("[data-swipe]");
  if (!el) return;
  touchEndX = e.touches[0].clientX;
}, { passive: true });

document.addEventListener("touchend", (e) => {
  const el = e.target.closest("[data-swipe]");
  if (!el) return;
  const idx = Number(el.getAttribute("data-feature-index"));
  const diff = touchStartX - touchEndX;
  if (Math.abs(diff) > 50) {
    const cur = state.featureImageIndex[idx] || 0;
    const max = FEATURES_LIST[idx].images.length - 1;
    if (diff > 0 && cur < max) setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [idx]: cur + 1 }) });
    else if (diff < 0 && cur > 0) setState({ featureImageIndex: Object.assign({}, state.featureImageIndex, { [idx]: cur - 1 }) });
  }
});

/* ============ INIT ============ */
window.addEventListener("hashchange", () => {
  const nextRoute = location.hash.includes("upgrade") ? "upgrade" : "landing";
  if (nextRoute !== state.route) setState({ route: nextRoute });
});

function startAutoplay() {
  clearInterval(autoplayTimer);
  autoplayTimer = setInterval(() => {
    if (state.autoPlay && state.route === "landing") {
      state.activeFeature = (state.activeFeature + 1) % FEATURES_LIST.length;
      render();
    }
  }, 4000);
}

function startOtpTimer() {
  clearInterval(otpTimer);
  otpTimer = setInterval(() => {
    if (state.route === "upgrade" && state.up_screen === "otp" && state.up_otpSeconds > 0) {
      state.up_otpSeconds -= 1;
      const elText = document.getElementById("otp-resend-text");
      if (state.up_otpSeconds > 0 && elText) {
        elText.textContent = t().up.otp_resend_in + state.up_otpSeconds + t().up.otp_resend_suffix;
      } else if (state.up_otpSeconds === 0) {
        render();
      }
    }
  }, 1000);
}

render();
startAutoplay();
startOtpTimer();
