"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const I18N = window.SPEAKUP_ORG_I18N;
  const $ = (id) => document.getElementById(id);

  const simTrack = $("simTrack");
  const simCoi = $("simCoi");
  const simCategory = $("simCategory");
  const simSummary = $("simSummary");
  const simRunBtn = $("simRunBtn");
  const langBtn = $("langBtn");

  const presetNormalBtn = $("presetNormalBtn");
  const presetCoiBtn = $("presetCoiBtn");
  const presetMedBtn = $("presetMedBtn");

  const tabReporter = $("tabReporter");
  const tabSec = $("tabSec");
  const tabSup = $("tabSup");
  const tabLegal = $("tabLegal");

  const notifyPreview = $("notifyPreview");
  const cardTitle = $("cardTitle");
  const cardDesc = $("cardDesc");
  const cardMeta = $("cardMeta");

  const permSec = $("permSec");
  const permSup = $("permSup");
  const permMed = $("permMed");

  const auditTableBody = $("auditTableBody");
  const verifyChainBtn = $("verifyChainBtn");
  const tamperRowBtn = $("tamperRowBtn");
  const chainStatusBadge = $("chainStatusBadge");

  function resolveInitialLang() {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "en") return "en";
    if (param === "zh" || param === "zh-HK") return "zh-HK";
    try {
      const saved = window.localStorage.getItem("orgdemo_speakup_lang");
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    return "zh-HK";
  }

  let currentLang = resolveInitialLang();
  let currentRole = "SUPERVISORY";
  let isTampered = false;
  let originalRow2StatusCode = null;
  let isBusy = false;

  let lastOutcome = {
    caseId: "WB-SUP-D5D69A81E4C2",
    track: "WB",
    isCoi: true,
    isFailClosed: false,
    catKey: "CAT1",
    vaultKey: "SUP",
    summary: I18N[currentLang].defaultRemark
  };

  let auditLedger = [];

  const t = () => I18N[currentLang];

  function resolvePath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc != null ? acc[part] : undefined), obj);
  }

  function buildHashPayload(prevHash, caseId, trackCode, vaultKey, statusCode) {
    return [prevHash, caseId, trackCode, vaultKey, statusCode].join("|");
  }

  function generateCaseId(prefix) {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(6);
      window.crypto.getRandomValues(bytes);
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
      return prefix + hex;
    }
    return prefix + Date.now().toString(16).slice(-12).toUpperCase();
  }

  async function computeSha256Hex(message) {
    if (window.crypto && window.crypto.subtle) {
      const msgBuffer = new TextEncoder().encode(message);
      const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgBuffer);
      return Array.from(new Uint8Array(hashBuffer), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < message.length; i += 1) {
      const ch = message.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (
      (h2 >>> 0).toString(16).padStart(8, "0") +
      (h1 >>> 0).toString(16).padStart(8, "0") +
      "_offline_fallback"
    );
  }

  async function initDefaultAuditChain() {
    auditLedger = [];
    isTampered = false;
    originalRow2StatusCode = null;

    const r1 = {
      caseId: "SYS-INIT-0001",
      trackCode: "SYSTEM_INIT",
      vaultKey: "ALL",
      statusCode: "INIT_READY",
      prevHash: "GENESIS_BLOCK"
    };
    r1.rowHash = await computeSha256Hex(
      buildHashPayload(r1.prevHash, r1.caseId, r1.trackCode, r1.vaultKey, r1.statusCode)
    );
    auditLedger.push(r1);

    const r2 = {
      caseId: lastOutcome.caseId,
      trackCode: "WB_COI",
      vaultKey: "SUP",
      statusCode: "COI_NOTIFIED",
      prevHash: r1.rowHash
    };
    r2.rowHash = await computeSha256Hex(
      buildHashPayload(r2.prevHash, r2.caseId, r2.trackCode, r2.vaultKey, r2.statusCode)
    );
    auditLedger.push(r2);

    renderAuditTable();
    await verifyAuditChain();
  }

  async function appendAuditEvent(caseId, trackCode, vaultKey, statusCode) {
    const prevHash = auditLedger.length > 0 ? auditLedger[auditLedger.length - 1].rowHash : "GENESIS_BLOCK";
    const rowHash = await computeSha256Hex(
      buildHashPayload(prevHash, caseId, trackCode, vaultKey, statusCode)
    );

    auditLedger.push({ caseId, trackCode, vaultKey, statusCode, prevHash, rowHash });
    renderAuditTable();
    await verifyAuditChain();
  }

  function renderAuditTable() {
    const dict = t();
    auditTableBody.textContent = "";
    const fragment = document.createDocumentFragment();

    auditLedger.forEach((row, idx) => {
      const tr = document.createElement("tr");
      if (isTampered && idx === 1) {
        tr.className = "status-locked";
      }

      const tdId = document.createElement("td");
      const strongId = document.createElement("strong");
      strongId.textContent = row.caseId;
      tdId.appendChild(strongId);

      const tdTrack = document.createElement("td");
      tdTrack.textContent = dict.trackLabels[row.trackCode] || row.trackCode;

      const tdVault = document.createElement("td");
      tdVault.textContent = dict.vaultLabels[row.vaultKey] || row.vaultKey;

      const tdStatus = document.createElement("td");
      tdStatus.textContent = dict.statusLabels[row.statusCode] || row.statusCode;

      const tdPrev = document.createElement("td");
      tdPrev.className = "hash-mono";
      tdPrev.title = row.prevHash;
      tdPrev.textContent = row.prevHash === "GENESIS_BLOCK" ? "GENESIS" : `${row.prevHash.slice(0, 12)}...`;

      const tdHash = document.createElement("td");
      tdHash.className = "hash-mono";
      tdHash.title = row.rowHash;
      tdHash.textContent = `${row.rowHash.slice(0, 18)}...`;

      tr.append(tdId, tdTrack, tdVault, tdStatus, tdPrev, tdHash);
      fragment.appendChild(tr);
    });

    auditTableBody.appendChild(fragment);
  }

  async function verifyAuditChain() {
    const dict = t();
    let expectedPrev = "GENESIS_BLOCK";

    for (let i = 0; i < auditLedger.length; i += 1) {
      const row = auditLedger[i];
      if (row.prevHash !== expectedPrev) {
        chainStatusBadge.className = "status-locked status-badge";
        chainStatusBadge.textContent = dict.chainStatus.brokenPrev(i + 1);
        return false;
      }

      const recomputed = await computeSha256Hex(
        buildHashPayload(row.prevHash, row.caseId, row.trackCode, row.vaultKey, row.statusCode)
      );
      if (recomputed !== row.rowHash) {
        chainStatusBadge.className = "status-locked status-badge";
        chainStatusBadge.textContent = dict.chainStatus.tampered(i + 1);
        return false;
      }
      expectedPrev = row.rowHash;
    }

    chainStatusBadge.className = "status-ok status-badge";
    chainStatusBadge.textContent = dict.chainStatus.intact(auditLedger.length);
    return true;
  }

  function updateTamperButtonLabel() {
    const dict = t();
    tamperRowBtn.textContent = isTampered ? dict.btnRestore : dict.btnTamper;
  }

  function syncBuiltInSummaryLanguage(otherLang, newDict) {
    const prevDict = I18N[otherLang];
    const presetKeys = ["normal", "coi", "med"];
    for (let i = 0; i < presetKeys.length; i += 1) {
      const k = presetKeys[i];
      if (simSummary.value === prevDict.presetSummaries[k]) {
        simSummary.value = newDict.presetSummaries[k];
      }
      if (lastOutcome.summary === prevDict.presetSummaries[k]) {
        lastOutcome.summary = newDict.presetSummaries[k];
      }
    }
    if (simSummary.value === prevDict.defaultRemark) {
      simSummary.value = newDict.defaultRemark;
    }
    if (lastOutcome.summary === prevDict.defaultRemark) {
      lastOutcome.summary = newDict.defaultRemark;
    }
  }

  function applyStaticI18n() {
    const dict = t();
    document.documentElement.lang = currentLang;
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = resolvePath(dict, key);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    Array.from(simTrack.options).forEach((opt) => {
      if (dict.tracks[opt.value]) opt.text = dict.tracks[opt.value];
    });
    Array.from(simCoi.options).forEach((opt) => {
      if (dict.coiOptions[opt.value]) opt.text = dict.coiOptions[opt.value];
    });
    Array.from(simCategory.options).forEach((opt) => {
      if (dict.categories[opt.value]) opt.text = dict.categories[opt.value];
    });

    const otherLang = currentLang === "en" ? "zh-HK" : "en";
    syncBuiltInSummaryLanguage(otherLang, dict);
    updateTamperButtonLabel();
  }

  function renderRoleScopedNotification() {
    const dict = t();
    const n = dict.notifications;
    const mp = dict.metaPrefix;
    const catText = dict.categories[lastOutcome.catKey] || lastOutcome.catKey;
    const vaultName = dict.vaultLabels[lastOutcome.vaultKey] || lastOutcome.vaultKey;
    const headHash = auditLedger.length > 0 ? auditLedger[auditLedger.length - 1].rowHash.slice(0, 16) : "GENESIS";

    if (currentRole === "REPORTER") {
      notifyPreview.className = lastOutcome.track === "MED" ? "adaptive-card-preview med-alert" : "adaptive-card-preview";
      cardTitle.textContent = n.reporterTitle(lastOutcome.caseId, lastOutcome.track === "WB");
      cardDesc.textContent = n.reporterDesc(lastOutcome.isCoi);
      cardMeta.textContent = `${mp.vault}: ${vaultName} · ${mp.hash}: ${headHash}...`;
      return;
    }

    if (currentRole === "SECRETARIAT") {
      if (lastOutcome.isCoi) {
        notifyPreview.className = "adaptive-card-preview coi-alert";
        cardTitle.textContent = n.secBlockedTitle;
        cardDesc.textContent = n.secBlockedDesc;
        cardMeta.textContent = `${mp.vault}: ${dict.vaultLabels.SUP} (Blocked)`;
      } else {
        notifyPreview.className = lastOutcome.track === "MED" ? "adaptive-card-preview med-alert" : "adaptive-card-preview";
        cardTitle.textContent = n.secNormalTitle(lastOutcome.caseId, lastOutcome.track === "MED");
        cardDesc.textContent = n.secNormalDesc(catText, lastOutcome.summary);
        cardMeta.textContent = `${mp.vault}: ${vaultName} · ${mp.recipient}: secretariat@orgdemo.local · ${mp.hash}: ${headHash}...`;
      }
      return;
    }

    if (currentRole === "SUPERVISORY") {
      if (lastOutcome.isCoi) {
        notifyPreview.className = "adaptive-card-preview coi-alert";
        cardTitle.textContent = n.supCoiTitle(lastOutcome.caseId, lastOutcome.isFailClosed);
        cardDesc.textContent = n.supCoiDesc(catText, lastOutcome.summary);
        cardMeta.textContent = `${mp.vault}: ${dict.vaultLabels.SUP} · ${mp.recipient}: oversight@orgdemo.local (CC: legal@orgdemo.local)`;
      } else {
        notifyPreview.className = "adaptive-card-preview";
        cardTitle.textContent = n.supAuditTitle(lastOutcome.caseId);
        cardDesc.textContent = n.supAuditDesc;
        cardMeta.textContent = `${mp.vault}: ${vaultName} · ${mp.hash}: ${headHash}...`;
      }
      return;
    }

    // LEGAL role
    if (lastOutcome.isCoi) {
      notifyPreview.className = "adaptive-card-preview coi-alert";
      cardTitle.textContent = n.supCoiTitle(lastOutcome.caseId, lastOutcome.isFailClosed);
      cardDesc.textContent = n.supCoiDesc(catText, lastOutcome.summary);
      cardMeta.textContent = `${mp.vault}: ${dict.vaultLabels.SUP} · ${mp.recipient}: legal@orgdemo.local · ${mp.hash}: ${headHash}...`;
    } else {
      notifyPreview.className = "adaptive-card-preview";
      cardTitle.textContent = n.legalStandbyTitle;
      cardDesc.textContent = n.legalStandbyDesc;
      cardMeta.textContent = `${mp.recipient}: legal@orgdemo.local`;
    }
  }

  function renderSimulation() {
    const p = t().perms;
    const tabs = [
      { el: tabReporter, role: "REPORTER", activeClass: "active-reporter" },
      { el: tabSec, role: "SECRETARIAT", activeClass: "active-sec" },
      { el: tabSup, role: "SUPERVISORY", activeClass: "active-sup" },
      { el: tabLegal, role: "LEGAL", activeClass: "active-legal" }
    ];

    tabs.forEach(({ el, role, activeClass }) => {
      const isActive = currentRole === role;
      el.className = isActive ? `role-tab ${activeClass}` : "role-tab";
      el.setAttribute("aria-pressed", String(isActive));
    });

    if (currentRole === "REPORTER") {
      permSec.className = "status-locked";
      permSec.textContent = p.reporterZero;
      permSup.className = "status-locked";
      permSup.textContent = p.reporterZero;
      permMed.className = "status-locked";
      permMed.textContent = p.reporterZero;
    } else if (currentRole === "SECRETARIAT") {
      permSec.className = "status-ok";
      permSec.textContent = p.secOk;
      permSup.className = "status-locked";
      permSup.textContent = p.secBlocked;
      permMed.className = "status-ok";
      permMed.textContent = p.secOk;
    } else if (currentRole === "SUPERVISORY") {
      permSec.className = "status-warn";
      permSec.textContent = p.supAudit;
      permSup.className = "status-ok";
      permSup.textContent = p.supFull;
      permMed.className = "status-warn";
      permMed.textContent = p.supAudit;
    } else {
      permSec.className = "status-locked";
      permSec.textContent = p.legalZero;
      permSup.className = "status-ok";
      permSup.textContent = p.legalFull;
      permMed.className = "status-locked";
      permMed.textContent = p.legalZero;
    }

    renderRoleScopedNotification();
  }

  async function runSimulation(preferredRole) {
    if (isBusy) return;
    isBusy = true;
    simRunBtn.disabled = true;

    try {
      const track = simTrack.value;
      const coiVal = simCoi.value;
      const catKey = simCategory.value;
      const summary = simSummary.value.trim().slice(0, 200) || t().defaultRemark;

      const isCoi = coiVal !== "NO";
      const isFailClosed = coiVal === "AMBIGUOUS";

      let prefix = "WB-SEC-";
      let trackCode = "WB_STD";
      let vaultKey = "SEC";
      let statusCode = "NOTIFIED";

      if (track === "WB") {
        if (isCoi) {
          prefix = "WB-SUP-";
          trackCode = isFailClosed ? "WB_FAIL_CLOSED" : "WB_COI";
          vaultKey = "SUP";
          statusCode = "COI_NOTIFIED";
        }
      } else {
        if (isCoi) {
          prefix = "MED-SUP-";
          trackCode = isFailClosed ? "MED_FAIL_CLOSED" : "MED_COI";
          vaultKey = "SUP";
          statusCode = "COI_NOTIFIED";
        } else {
          prefix = "MED-";
          trackCode = "MED_STD";
          vaultKey = "MED";
          statusCode = "MED_NOTIFIED";
        }
      }

      const caseId = generateCaseId(prefix);
      lastOutcome = { caseId, track, isCoi, isFailClosed, catKey, vaultKey, summary };
      currentRole = preferredRole || (isCoi ? "SECRETARIAT" : "SECRETARIAT");
      if (!preferredRole) {
        currentRole = isCoi ? "SUPERVISORY" : "SECRETARIAT";
      }

      await appendAuditEvent(caseId, trackCode, vaultKey, statusCode);
      renderSimulation();
    } finally {
      isBusy = false;
      simRunBtn.disabled = false;
    }
  }

  simRunBtn.addEventListener("click", () => {
    runSimulation();
  });

  presetNormalBtn.addEventListener("click", () => {
    simTrack.value = "WB";
    simCoi.value = "NO";
    simCategory.value = "CAT2";
    simSummary.value = t().presetSummaries.normal;
    runSimulation("SECRETARIAT");
  });

  presetCoiBtn.addEventListener("click", () => {
    simTrack.value = "WB";
    simCoi.value = "YES";
    simCategory.value = "CAT1";
    simSummary.value = t().presetSummaries.coi;
    // Switch directly to Admin view so colleagues immediately see the "Blocked!" contrast
    runSimulation("SECRETARIAT");
  });

  presetMedBtn.addEventListener("click", () => {
    simTrack.value = "MED";
    simCoi.value = "NO";
    simCategory.value = "CAT3";
    simSummary.value = t().presetSummaries.med;
    runSimulation("REPORTER");
  });

  langBtn.addEventListener("click", async () => {
    currentLang = currentLang === "zh-HK" ? "en" : "zh-HK";
    try {
      window.localStorage.setItem("orgdemo_speakup_lang", currentLang);
    } catch (e) {}
    applyStaticI18n();
    renderSimulation();
    renderAuditTable();
    await verifyAuditChain();
  });

  tabReporter.addEventListener("click", () => { currentRole = "REPORTER"; renderSimulation(); });
  tabSec.addEventListener("click", () => { currentRole = "SECRETARIAT"; renderSimulation(); });
  tabSup.addEventListener("click", () => { currentRole = "SUPERVISORY"; renderSimulation(); });
  tabLegal.addEventListener("click", () => { currentRole = "LEGAL"; renderSimulation(); });

  verifyChainBtn.addEventListener("click", async () => {
    await verifyAuditChain();
  });

  tamperRowBtn.addEventListener("click", async () => {
    if (auditLedger.length < 2) return;
    if (!isTampered) {
      originalRow2StatusCode = auditLedger[1].statusCode;
      auditLedger[1].statusCode = "TAMPERED_STATUS";
      isTampered = true;
    } else {
      auditLedger[1].statusCode = originalRow2StatusCode || "COI_NOTIFIED";
      isTampered = false;
    }
    updateTamperButtonLabel();
    renderAuditTable();
    await verifyAuditChain();
  });

  applyStaticI18n();
  initDefaultAuditChain().then(() => {
    renderSimulation();
  });
});
