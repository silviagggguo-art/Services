const { lifecycle, sceneFilters, servicePackages } = window.LEGAL_SERVICES_DATA;

const icons = {
  launch: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M18 4c5 1 8 4 9 9l-7 7-8-8 6-8Z"/><path d="m12 12-5 2-3 5 8-1M20 20l-2 8 5-3 2-6M12 22c-3 0-5 2-5 5 3 0 5-2 5-5Z"/><circle cx="20.5" cy="10.5" r="2"/></svg>',
  network: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="6" r="3"/><circle cx="7" cy="23" r="3"/><circle cx="25" cy="23" r="3"/><path d="M14.5 8.7 8.5 20M17.5 8.7l6 11.3M10 23h12"/><circle cx="16" cy="17" r="3"/></svg>',
  chip: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="8" width="16" height="16" rx="3"/><rect x="12" y="12" width="8" height="8" rx="1"/><path d="M12 3v5m8-5v5M12 24v5m8-5v5M3 12h5m-5 8h5m16-8h5m-5 8h5"/></svg>',
  server: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="4" width="20" height="8" rx="2"/><rect x="6" y="12" width="20" height="8" rx="2"/><rect x="6" y="20" width="20" height="8" rx="2"/><path d="M10 8h.1M10 16h.1M10 24h.1M15 8h7M15 16h7M15 24h7"/></svg>',
  globe: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"/><path d="M4 16h24M16 4c4 4 5 8 5 12s-1 8-5 12c-4-4-5-8-5-12s1-8 5-12Z"/></svg>',
  robot: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3v4M13 3h6"/><rect x="6" y="8" width="20" height="15" rx="5"/><circle cx="12" cy="15" r="1.5"/><circle cx="20" cy="15" r="1.5"/><path d="M11 20h10M9 23v5m14-5v5M3 13h3m20 0h3"/></svg>',
  nodes: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="6" r="3"/><circle cx="7" cy="25" r="3"/><circle cx="25" cy="25" r="3"/><path d="M16 9v6M7 22v-5h18v5"/><rect x="12" y="14" width="8" height="6" rx="2"/></svg>',
  contract: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 3h12l5 5v21H8Z"/><path d="M20 3v6h5M12 14h9M12 19h9M12 24h5"/></svg>'
};

const lifecycleRoot = document.querySelector("#lifecycle");
const filterRoot = document.querySelector("#scenario-filters");
const coreRoot = document.querySelector("#core-services");
const specializedRoot = document.querySelector("#specialized-services");
const clearButton = document.querySelector("#clear-filter");
const filterStatus = document.querySelector("#filter-status");
const drawerLayer = document.querySelector("#drawer-layer");
const drawer = document.querySelector("#service-drawer");
const drawerContent = document.querySelector("#drawer-content");
const toast = document.querySelector("#contact-toast");

let selectedScene = null;
let currentPackage = null;
let returnFocus = null;
let toastTimer = null;

function renderLifecycle() {
  lifecycleRoot.innerHTML = lifecycle.map((item, index) => `
    <div class="lifecycle-node" role="listitem" style="animation-delay:${index * 70}ms">
      <div class="node-dot">${String(index + 1).padStart(2, "0")}</div>
      <strong>${item.stage}</strong><span>${item.label}</span>
    </div>`).join("");
}

function renderFilters() {
  filterRoot.innerHTML = sceneFilters.map(scene => `<button class="filter-button" type="button" data-scene="${scene.id}" aria-pressed="false">${scene.label}</button>`).join("");
}

function cardTemplate(pkg, index) {
  const isCore = pkg.type === "core";
  const chips = pkg.scenarios.slice(0, isCore ? 6 : 4).map(x => `<span class="scenario-chip">${x}</span>`).join("");
  return `<article class="service-card ${isCore ? "core-card" : "specialized-card"} reveal" data-package="${pkg.id}" style="animation-delay:${Math.min(index * 75, 400)}ms">
    <div class="card-top"><span class="card-type">${isCore ? "CORE SERVICE" : "SPECIALIZED"}</span><span class="card-number">${pkg.number}</span></div>
    <span class="related-badge" hidden>与当前场景相关</span>
    <div class="icon-wrap">${icons[pkg.icon]}</div>
    <h3>${pkg.title}</h3>
    <p class="card-summary">${pkg.summary}</p>
    <p class="scenario-label">适用场景</p>
    <div class="scenario-chips">${chips}</div>
    <div class="card-bottom"><span class="item-count"><strong>${String(pkg.items.length).padStart(2, "0")}</strong> 项服务</span><button class="card-button" type="button" data-open-package="${pkg.id}" aria-haspopup="dialog">${isCore ? "查看详细服务" : "展开服务"}<span aria-hidden="true">→</span></button></div>
  </article>`;
}

function renderCards() {
  const core = servicePackages.filter(x => x.type === "core");
  const specialized = servicePackages.filter(x => x.type === "specialized");
  coreRoot.innerHTML = core.map(cardTemplate).join("");
  specializedRoot.innerHTML = specialized.map((pkg, i) => cardTemplate(pkg, i + core.length)).join("");
}

function setFilter(sceneId) {
  selectedScene = selectedScene === sceneId ? null : sceneId;
  const selected = sceneFilters.find(x => x.id === selectedScene);
  const related = new Set(selected?.packages || []);
  document.querySelectorAll("[data-scene]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.scene === selectedScene)));
  document.querySelectorAll("[data-package]").forEach(card => {
    const match = !selected || related.has(card.dataset.package);
    card.classList.toggle("is-related", Boolean(selected && match));
    card.classList.toggle("is-dimmed", Boolean(selected && !match));
    card.querySelector(".related-badge").hidden = !(selected && match);
  });
  clearButton.hidden = !selected;
  filterStatus.textContent = selected ? `已选择“${selected.label}”，高亮 ${related.size} 个相关服务包。` : "已清除筛选，显示全部服务包。";
  if (selected) document.querySelector("#service-packages").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function groupTemplate(group) {
  return `<section class="service-group">${group.title ? `<h4>${group.title}</h4>` : ""}<ul>${group.items.map(item => `<li>${item}</li>`).join("")}</ul></section>`;
}

function accordionTemplate(item, index, pkgId) {
  const panelId = `${pkgId}-item-${index}-panel`;
  const triggerId = `${pkgId}-item-${index}-trigger`;
  const preview = item.scenario || "查看服务范围及具体事项";
  return `<section class="accordion-item">
    <h4><button id="${triggerId}" class="accordion-trigger" type="button" aria-expanded="false" aria-controls="${panelId}">
      <span class="accordion-index">${String(index + 1).padStart(2, "0")}</span>
      <span class="accordion-title-wrap"><strong>${item.title}</strong><small>${preview}</small></span>
      <span class="accordion-mark" aria-hidden="true">+</span>
    </button></h4>
    <div id="${panelId}" class="accordion-panel" role="region" aria-labelledby="${triggerId}" hidden><div>
      <div class="accordion-body">
        <div class="detail-block"><h4>适用场景</h4><p>${item.scenario || "原文未单列适用场景，具体范围以右侧服务事项为准。"}</p></div>
        <div class="detail-block"><h4>服务内容</h4>${item.intro ? `<p class="service-intro">${item.intro}</p>` : ""}<div class="groups">${item.groups.map(groupTemplate).join("")}</div>${item.note ? `<p class="item-note">${item.note}</p>` : ""}</div>
      </div>
    </div></div>
  </section>`;
}

function renderDrawer(pkg) {
  drawerContent.innerHTML = `
    <header class="drawer-header">
      <div class="drawer-kicker">SERVICE ${pkg.number} · ${pkg.type === "core" ? "CORE SERVICE" : "SPECIALIZED SERVICE"}</div>
      <h2 id="drawer-title" class="drawer-title">${pkg.title}</h2>
      <p class="drawer-summary">${pkg.sourceIntro}</p>
      <div class="drawer-meta">${pkg.scenarios.map(x => `<span class="scenario-chip">${x}</span>`).join("")}</div>
      <div class="drawer-actions"><button class="button button-primary consultation-trigger" type="button">${pkg.cta} <span aria-hidden="true">↗</span></button><span class="item-count"><strong>${String(pkg.items.length).padStart(2, "0")}</strong> 项分项服务</span></div>
    </header>
    <div class="drawer-section-title"><h3>服务项目</h3><span>选择项目查看适用场景与完整服务内容</span></div>
    <div class="accordion">${pkg.items.map((item, index) => accordionTemplate(item, index, pkg.id)).join("")}</div>
    ${pkg.boundaryNote ? `<div class="boundary-note"><strong>服务协作说明：</strong>${pkg.boundaryNote}</div>` : ""}
    <section class="drawer-cta"><div><h3>${pkg.cta}</h3><p>联系入口将复用 Pitchbook 现有联系表单或预约方式。</p></div><button class="button button-light consultation-trigger" type="button">联系专业团队 <span aria-hidden="true">→</span></button></section>`;
}

function openDrawer(pkgId, trigger, updateHash = true) {
  const pkg = servicePackages.find(x => x.id === pkgId);
  if (!pkg) return;
  currentPackage = pkg;
  returnFocus = trigger || document.activeElement;
  renderDrawer(pkg);
  drawerLayer.hidden = false;
  document.body.classList.add("drawer-open");
  requestAnimationFrame(() => {
    drawerLayer.classList.add("is-open");
    drawer.focus();
  });
  if (updateHash) history.replaceState(null, "", `#service=${pkg.id}`);
}

function closeDrawer() {
  if (drawerLayer.hidden) return;
  drawerLayer.classList.remove("is-open");
  document.body.classList.remove("drawer-open");
  const focusTarget = returnFocus;
  window.setTimeout(() => {
    drawerLayer.hidden = true;
    drawerContent.innerHTML = "";
    currentPackage = null;
    history.replaceState(null, "", `${location.pathname}${location.search}`);
    focusTarget?.focus?.();
  }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 340);
}

function toggleAccordion(button) {
  const panel = document.getElementById(button.getAttribute("aria-controls"));
  const shouldOpen = button.getAttribute("aria-expanded") !== "true";
  drawerContent.querySelectorAll(".accordion-trigger[aria-expanded='true']").forEach(openButton => {
    if (openButton === button) return;
    openButton.setAttribute("aria-expanded", "false");
    const openPanel = document.getElementById(openButton.getAttribute("aria-controls"));
    openPanel.classList.remove("is-open");
    window.setTimeout(() => { if (!openPanel.classList.contains("is-open")) openPanel.hidden = true; }, 330);
  });
  button.setAttribute("aria-expanded", String(shouldOpen));
  if (shouldOpen) {
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("is-open"));
    window.setTimeout(() => button.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 180);
  } else {
    panel.classList.remove("is-open");
    window.setTimeout(() => { if (!panel.classList.contains("is-open")) panel.hidden = true; }, 330);
  }
}

function showContactNotice() {
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 6000);
}

function trapFocus(event) {
  if (event.key !== "Tab" || drawerLayer.hidden) return;
  const focusables = [...drawer.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])")];
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
}

document.addEventListener("click", event => {
  const filter = event.target.closest("[data-scene]");
  if (filter) return setFilter(filter.dataset.scene);
  const open = event.target.closest("[data-open-package]");
  if (open) return openDrawer(open.dataset.openPackage, open);
  if (event.target.closest("[data-close-drawer]")) return closeDrawer();
  const accordion = event.target.closest(".accordion-trigger");
  if (accordion) return toggleAccordion(accordion);
  if (event.target.closest(".consultation-trigger")) return showContactNotice();
  if (event.target.closest("#contact-toast button")) toast.hidden = true;
});

clearButton.addEventListener("click", () => setFilter(null));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !drawerLayer.hidden) closeDrawer();
  trapFocus(event);
});

renderLifecycle();
renderFilters();
renderCards();

const hashMatch = location.hash.match(/^#service=([\w-]+)$/);
if (hashMatch) openDrawer(hashMatch[1], null, false);
