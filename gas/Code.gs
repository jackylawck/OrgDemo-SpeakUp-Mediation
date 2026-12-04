/**
 * @fileoverview OrgDemo-SpeakUp-Mediation — Deterministic GAS Governance Engine (v2.2 Reference Implementation)
 * @author 羅子淇 (Jacky Law)
 * @license MIT
 *
 * Non-AI Scope & Control-Mapping Notice:
 * Zero AI/ML components are used; all routing is strictly rule-based and deterministic.
 * Technical controls are mapped to selected principles of ISO 37002, ISO/IEC 27001/27701,
 * HK PDPO (Cap. 486 DPP4), and HK Mediation Ordinance (Cap. 620). Software controls alone
 * do not constitute formal ISO certification or statutory legal compliance.
 *
 * Core Engineering & Reliability Controls:
 * 1. Lock Safety (Fail-Fast): tryLock() aborts mutation & raises system alert on contention timeout.
 * 2. Durable Idempotency: 64-bit (16-hex) deterministic CaseID + Cache (6h GAS max) & Column-A TextFinder.
 * 3. Fail-Closed COI Gate (ISO 37002-aligned): Tightened explicit Yes/No regex; missing/ambiguous defaults to Vault.
 * 4. Notification Provability Loop (At-Least-Once):
 *    - Row persisted first with EMAIL_PENDING; quota-checked; status write auto-relocates on row-shift.
 *    - Daily health check retries EMAIL_RETRY_NEEDED and recovers stalled EMAIL_PENDING (>15 mins).
 *    - Meta-monitoring persists health-report delivery failures to surface on the next successful run.
 * 5. Isolated Daily Health Check: Per-vault try/catch isolation, SLA aging, and file-level Drive sharing audit.
 */

"use strict";

const ENGINE_CONSTANTS = Object.freeze({
  CONFIG_CACHE_KEY: "ORGDEMO_GOV_CONFIG_V2_2",
  CONFIG_CACHE_TTL_SEC: 300,
  IDEMPOTENCY_CACHE_TTL_SEC: 21600, // Hard maximum allowed by Google Apps Script CacheService (6 hours)
  LOCK_WAIT_MS: 15000,
  CASE_ID_HEX_LEN: 16, // 64-bit collision resistance
  SLA_MAX_PENDING_DAYS: 5,
  STALE_PENDING_MINUTES: 15, // Recover EMAIL_PENDING rows stuck by mid-execution interruption
  MIN_DAILY_MAIL_QUOTA: 2,
  EXPECTED_TIMEZONE: "Asia/Hong_Kong",
  PROP_LAST_HEALTH_REPORT_FAILED: "LAST_HEALTH_REPORT_FAILED_AT",
  VAULT_TYPES: Object.freeze({
    WB_SEC: "WB_SEC",
    SUP_VAULT: "SUP_VAULT",
    MED: "MED"
  }),
  REQUIRED_WB_FIELDS: [
    "Category",
    "COI_Gate_Implicates_ExCo_Or_Secretariat",
    "Urgency",
    "Incident_Details",
    "Evidence_Note",
    "Optional_Contact"
  ],
  REQUIRED_MED_FIELDS: [
    "Cap620_Confidentiality_Ack",
    "COI_Gate_Implicates_ExCo_Or_Secretariat",
    "Dispute_Category",
    "Dispute_Summary",
    "Preferred_Time_Slot"
  ]
});

/* ==========================================================================
 * 1. CONFIGURATION SERVICE (Batch Read + TTL Cache)
 * ========================================================================== */

function getGovernanceConfig_(bypassCache) {
  const cache = CacheService.getScriptCache();
  if (!bypassCache) {
    const cached = cache.get(ENGINE_CONSTANTS.CONFIG_CACHE_KEY);
    if (cached) return JSON.parse(cached);
  }

  const raw = PropertiesService.getScriptProperties().getProperties();
  const cfg = {
    FORM_WB_ID: (raw.FORM_WB_ID || "").trim(),
    FORM_MED_ID: (raw.FORM_MED_ID || "").trim(),
    SHEET_SECRETARIAT_ID: (raw.SHEET_SECRETARIAT_ID || "").trim(),
    SHEET_SUPERVISORY_ID: (raw.SHEET_SUPERVISORY_ID || "").trim(),
    SHEET_MEDIATION_ID: (raw.SHEET_MEDIATION_ID || "").trim(),
    EMAIL_SECRETARIAT: (raw.EMAIL_SECRETARIAT || "").trim(),
    EMAIL_SUPERVISORY_CHAIR: (raw.EMAIL_SUPERVISORY_CHAIR || "").trim(),
    EMAIL_LEGAL_ADVISOR: (raw.EMAIL_LEGAL_ADVISOR || "").trim()
  };

  cache.put(
    ENGINE_CONSTANTS.CONFIG_CACHE_KEY,
    JSON.stringify(cfg),
    ENGINE_CONSTANTS.CONFIG_CACHE_TTL_SEC
  );
  return cfg;
}

/* ==========================================================================
 * 2. CRYPTOGRAPHY, FORMATTING & FAIL-CLOSED COI EVALUATOR
 * ========================================================================== */

function computeSha256_(rawPayload) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    rawPayload,
    Utilities.Charset.UTF_8
  );
  return digest.map(b => ("0" + (b & 0xff).toString(16)).slice(-2)).join("");
}

function generateDeterministicCaseId_(prefix, fullResponseId) {
  const shortHash = computeSha256_(String(fullResponseId))
    .slice(0, ENGINE_CONSTANTS.CASE_ID_HEX_LEN)
    .toUpperCase();
  return `${prefix}${shortHash}`;
}

function formatAnswer_(val, fallback) {
  if (val === null || val === undefined) return fallback || "";
  if (Array.isArray(val)) {
    const joined = val.map(v => String(v).trim()).filter(Boolean).join("; ");
    return joined || (fallback || "");
  }
  const str = String(val).trim();
  return str === "" ? (fallback || "") : str;
}

/**
 * Fail-Closed COI Evaluator (ISO 37002 Impartiality Control):
 * - Explicit No  -> Route to Secretariat
 * - Explicit Yes -> Route to Supervisory Vault
 * - Ambiguous/Missing (e.g., "是否", altered wording, blank) -> Fail-Closed to Supervisory Vault
 */
function evaluateCoiFailClosed_(rawAnswer) {
  const normalized = formatAnswer_(rawAnswer, "");
  if (!normalized) {
    return { isEscalated: true, reason: "FAIL_CLOSED_MISSING_COI_FIELD" };
  }

  const lower = normalized.toLowerCase();
  const isExplicitNo =
    /^否($|（|\(|\s|—|-|，|,)/.test(normalized) ||
    /^no($|\s|\(|—|-|,)/.test(lower) ||
    lower === "false";

  // Tightened regex prevents false matches on words like "是否" or "但是"
  const isExplicitYes =
    /^是($|（|\(|\s|—|-|，|,|的)/.test(normalized) ||
    /^yes($|\s|\(|—|-|,)/.test(lower) ||
    lower === "true";

  if (isExplicitNo && !isExplicitYes) {
    return { isEscalated: false, reason: "EXPLICIT_NO_COI" };
  }
  if (isExplicitYes && !isExplicitNo) {
    return { isEscalated: true, reason: "EXPLICIT_COI_DECLARED" };
  }
  return { isEscalated: true, reason: "FAIL_CLOSED_UNRECOGNIZED_OPTION" };
}

function formatInitialStatus_(baseStatus, coiEval) {
  if (!coiEval.isEscalated) {
    return `${baseStatus} | EMAIL_PENDING`;
  }
  const tag = coiEval.reason === "EXPLICIT_COI_DECLARED" ? "COI_ISOLATED" : coiEval.reason;
  return `${baseStatus} (${tag}) | EMAIL_PENDING`;
}

/* ==========================================================================
 * 3. REPOSITORY & NOTIFICATION SERVICE LAYER
 * ========================================================================== */

function findCaseRowById_(sheet, caseId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;

  const match = sheet
    .getRange(2, 1, lastRow - 1, 1)
    .createTextFinder(caseId)
    .matchEntireCell(true)
    .findNext();

  return match ? match.getRow() : -1;
}

/**
 * Fast, scalable idempotency guard:
 * 1. O(1) CacheService hit check (6-hour GAS max TTL)
 * 2. Server-side TextFinder scoped strictly to Column A
 */
function isDuplicateCase_(sheet, caseId) {
  const cache = CacheService.getScriptCache();
  const cacheKey = "DONE_" + caseId;
  if (cache.get(cacheKey)) return true;

  if (findCaseRowById_(sheet, caseId) !== -1) {
    cache.put(cacheKey, "1", ENGINE_CONSTANTS.IDEMPOTENCY_CACHE_TTL_SEC);
    return true;
  }
  return false;
}

function persistGovernanceRow_(sheetId, caseId, rowValues) {
  const ss = SpreadsheetApp.openById(sheetId);
  const sheet = ss.getSheets()[0];

  if (isDuplicateCase_(sheet, caseId)) {
    return { inserted: false, sheet: sheet, rowIndex: -1 };
  }

  sheet.appendRow(rowValues);
  const rowIndex = sheet.getLastRow();

  CacheService.getScriptCache().put(
    "DONE_" + caseId,
    "1",
    ENGINE_CONSTANTS.IDEMPOTENCY_CACHE_TTL_SEC
  );
  return { inserted: true, sheet: sheet, rowIndex: rowIndex };
}

/**
 * Row-shift safe status updater: verifies Column A matches expectedCaseId before writing Column H.
 */
function updateRowStatus_(sheet, rowIndex, expectedCaseId, newStatus) {
  if (rowIndex < 2) return false;
  const actualId = String(sheet.getRange(rowIndex, 1).getValue()).trim();
  if (actualId !== expectedCaseId) {
    console.warn(
      `Row-shift guard prevented overwrite at row ${rowIndex}: expected ${expectedCaseId}, found ${actualId}`
    );
    return false;
  }
  sheet.getRange(rowIndex, 8).setValue(newStatus);
  return true;
}

/**
 * Self-healing status updater: retries once via Column-A TextFinder if row index shifted.
 */
function updateRowStatusWithRelocate_(sheet, rowIndex, expectedCaseId, newStatus) {
  if (updateRowStatus_(sheet, rowIndex, expectedCaseId, newStatus)) {
    return true;
  }
  const relocatedRow = findCaseRowById_(sheet, expectedCaseId);
  if (relocatedRow !== -1) {
    return updateRowStatus_(sheet, relocatedRow, expectedCaseId, newStatus);
  }
  return false;
}

function dispatchNotificationWithQuotaGuard_(mailOptions) {
  const remaining = MailApp.getRemainingDailyQuota();
  if (remaining < ENGINE_CONSTANTS.MIN_DAILY_MAIL_QUOTA) {
    console.warn(`MailApp quota low (${remaining} remaining). Deferring notification to retry queue.`);
    return { sent: false, reason: "QUOTA_EXHAUSTED" };
  }

  try {
    MailApp.sendEmail(mailOptions);
    return { sent: true, reason: "OK" };
  } catch (err) {
    console.error("MailApp send failed (queued for retry): " + err.message);
    return { sent: false, reason: "SEND_ERROR" };
  }
}

/**
 * Unified notification dispatch & self-healing status reconciliation for both Track A and Track B.
 */
function finalizeNotification_(cfg, persistResult, caseId, mailOptions, initialStatus, trackLabel, coiEval) {
  const notifyRes = dispatchNotificationWithQuotaGuard_(mailOptions);
  const finalStatus = notifyRes.sent
    ? initialStatus.replace("EMAIL_PENDING", "NOTIFIED")
    : initialStatus.replace("EMAIL_PENDING", "EMAIL_RETRY_NEEDED");

  const statusWritten = updateRowStatusWithRelocate_(
    persistResult.sheet,
    persistResult.rowIndex,
    caseId,
    finalStatus
  );

  if (!statusWritten) {
    const alertMsg = `Notification dispatch result (${notifyRes.reason}) could not be reconciled to sheet status for ${caseId}; row not found after relocation.`;
    console.error("CRITICAL: " + alertMsg);
    sendEmergencySystemAlert_(cfg, "STATUS_WRITE_LOST", alertMsg);
  }

  console.info(
    `Processed ${trackLabel}: ${caseId} | COI=${coiEval.isEscalated} (${coiEval.reason}) | Mail=${notifyRes.reason} | StatusSaved=${statusWritten}`
  );
}

function sendEmergencySystemAlert_(cfg, errorCode, message) {
  try {
    if (!cfg || !cfg.EMAIL_SUPERVISORY_CHAIR) return;
    if (MailApp.getRemainingDailyQuota() < 1) return;
    MailApp.sendEmail({
      to: cfg.EMAIL_SUPERVISORY_CHAIR,
      subject: `🛑 [OrgDemo System Alert] Governance Engine Error: ${errorCode}`,
      body: [
        "AUTOMATED GOVERNANCE ENGINE FAILURE ALERT",
        "----------------------------------------------------------------------",
        `Error Code: ${errorCode}`,
        `Timestamp (UTC): ${new Date().toISOString()}`,
        `Details: ${message}`,
        "",
        "Action Required: Inspect Apps Script Executions log immediately to prevent case drop."
      ].join("\n")
    });
  } catch (ignore) {
    // Prevent secondary alert failure from masking primary exception
  }
}

/* ==========================================================================
 * 4. SETUP, SCHEMA VALIDATION & PRECISION TRIGGER INSTALLER
 * ========================================================================== */

function validateFormSchema_(formId, requiredTitles, formLabel) {
  const form = FormApp.openById(formId);
  const actualTitles = form.getItems().map(item => item.getTitle().trim());
  const missing = requiredTitles.filter(req => actualTitles.indexOf(req) === -1);
  if (missing.length > 0) {
    throw new Error(
      `[${formLabel}] 表單結構驗證失敗！缺少以下必要題目標題：${missing.join(", ")}`
    );
  }
}

/**
 * 僅需手動執行一次（或更新設定後執行）：
 * 1. 驗證 8 組指令碼屬性完整與專案時區
 * 2. 驗證兩張 Google Form 題目標題無拼寫誤差
 * 3. 以 EventType + TriggerSourceId 精確清理本引擎觸發器並重建
 */
function installGovernanceTriggers() {
  const cfg = getGovernanceConfig_(true);

  const missingKeys = Object.keys(cfg).filter(k => !cfg[k]);
  if (missingKeys.length > 0) {
    throw new Error(`請先在「指令碼屬性」補齊以下欄位：${missingKeys.join(", ")}`);
  }

  validateFormSchema_(cfg.FORM_WB_ID, ENGINE_CONSTANTS.REQUIRED_WB_FIELDS, "Demo-Form-01");
  validateFormSchema_(cfg.FORM_MED_ID, ENGINE_CONSTANTS.REQUIRED_MED_FIELDS, "Demo-Form-02");

  const managedFormIds = [cfg.FORM_WB_ID, cfg.FORM_MED_ID];

  ScriptApp.getProjectTriggers().forEach(trigger => {
    const fn = trigger.getHandlerFunction();
    const ev = trigger.getEventType();
    const srcId = trigger.getTriggerSourceId();

    const isManagedFormTrigger =
      fn === "onGovernanceFormSubmit" &&
      ev === ScriptApp.EventType.ON_FORM_SUBMIT &&
      managedFormIds.indexOf(srcId) !== -1;

    const isManagedHealthTrigger =
      fn === "runGovernanceHealthCheck" &&
      ev === ScriptApp.EventType.CLOCK;

    if (isManagedFormTrigger || isManagedHealthTrigger) {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  ScriptApp.newTrigger("onGovernanceFormSubmit")
    .forForm(cfg.FORM_WB_ID)
    .onFormSubmit()
    .create();

  ScriptApp.newTrigger("onGovernanceFormSubmit")
    .forForm(cfg.FORM_MED_ID)
    .onFormSubmit()
    .create();

  // Runs at 09:00 in script timezone (recommended: Asia/Hong_Kong)
  ScriptApp.newTrigger("runGovernanceHealthCheck")
    .timeBased()
    .everyDays(1)
    .atHour(9)
    .create();

  const tz = Session.getScriptTimeZone();
  const tzNote =
    tz === ENGINE_CONSTANTS.EXPECTED_TIMEZONE
      ? `✅ 時區正確 (${tz})`
      : `⚠️ 注意：目前時區為 ${tz}，建議於「專案設定」改為 ${ENGINE_CONSTANTS.EXPECTED_TIMEZONE} 以對齊香港時間 09:00`;

  const summary = ScriptApp.getProjectTriggers().map(
    t => `${t.getHandlerFunction()} [${t.getEventType()}] src=${t.getTriggerSourceId() || "CLOCK"}`
  );

  console.info(
    [
      "✅ 雙表單與每日健康檢查觸發器已成功安裝！",
      tzNote,
      "現行專案觸發器清單：",
      ...summary.map(s => "- " + s)
    ].join("\n")
  );
}

/* ==========================================================================
 * 5. MAIN TRIGGER ENTRY POINT (Fail-Fast Lock + Routing Orchestrator)
 * ========================================================================== */

function onGovernanceFormSubmit(e) {
  if (!e || !e.response || !e.source) {
    throw new Error("Governance Trigger invoked without a valid form event object.");
  }

  const cfg = getGovernanceConfig_(false);
  const lock = LockService.getScriptLock();
  const hasLock = lock.tryLock(ENGINE_CONSTANTS.LOCK_WAIT_MS);

  if (!hasLock) {
    const errMsg = `LockService timeout after ${ENGINE_CONSTANTS.LOCK_WAIT_MS}ms; submission aborted to protect data integrity.`;
    sendEmergencySystemAlert_(cfg, "LOCK_CONTENTION_TIMEOUT", errMsg);
    throw new Error(errMsg);
  }

  try {
    const formId = e.source.getId();
    const fullResponseId = e.response.getId();
    const timestamp = new Date().toISOString();

    // Parse answers strictly in volatile memory (PDPO DPP4: never log plaintext payloads)
    const answers = {};
    e.response.getItemResponses().forEach(item => {
      answers[item.getItem().getTitle().trim()] = item.getResponse();
    });

    if (formId === cfg.FORM_WB_ID) {
      routeWhistleblowingCase_(cfg, fullResponseId, timestamp, answers);
    } else if (formId === cfg.FORM_MED_ID) {
      const respondentEmail = e.response.getRespondentEmail() || "Authenticated-Participant";
      routeMediationCase_(cfg, fullResponseId, timestamp, respondentEmail, answers);
    } else {
      throw new Error(`Unrecognized Form ID triggered engine: ${formId}`);
    }
  } catch (err) {
    console.error("Governance Routing Exception: " + err.message);
    sendEmergencySystemAlert_(cfg, "ROUTING_EXCEPTION", err.message);
    throw err;
  } finally {
    lock.releaseLock();
  }
}

/* ==========================================================================
 * 6. PURE ROUTING DECISION BUILDERS & TRACK HANDLERS
 * ========================================================================== */

function buildWhistleblowingPlan_(cfg, fullResponseId, timestamp, answers) {
  const coiEval = evaluateCoiFailClosed_(answers["COI_Gate_Implicates_ExCo_Or_Secretariat"]);
  const isEscalated = coiEval.isEscalated;

  const category = formatAnswer_(answers["Category"], "General");
  const urgency = formatAnswer_(answers["Urgency"], "Standard");
  const details = formatAnswer_(answers["Incident_Details"]);
  const evidenceNote = formatAnswer_(answers["Evidence_Note"]);
  const contactInfo = formatAnswer_(answers["Optional_Contact"], "Anonymous");

  const caseId = generateDeterministicCaseId_(isEscalated ? "WB-SUP-" : "WB-SEC-", fullResponseId);
  const targetSheetId = isEscalated ? cfg.SHEET_SUPERVISORY_ID : cfg.SHEET_SECRETARIAT_ID;
  const auditHash = computeSha256_([caseId, timestamp, category, details].join("|"));
  const initialStatus = formatInitialStatus_("Pending Review", coiEval);

  const rowValues = [
    caseId, timestamp, category, urgency, details, evidenceNote, contactInfo, initialStatus, auditHash
  ];

  const mailOptions = isEscalated
    ? {
        to: cfg.EMAIL_SUPERVISORY_CHAIR,
        cc: cfg.EMAIL_LEGAL_ADVISOR,
        subject: `🚨 [COI Bypass Alert] High-Confidentiality Whistleblowing (${caseId})`,
        body: [
          "GOVERNANCE ALERT — CONFLICT OF INTEREST ISOLATION ACTIVE (ISO 37002-ALIGNED)",
          "----------------------------------------------------------------------",
          `Case ID: ${caseId}`,
          `Routing Trigger: ${coiEval.reason}`,
          `Timestamp (UTC): ${timestamp}`,
          `Category: ${category}`,
          `Urgency: ${urgency}`,
          `SHA-256 Audit Checksum: ${auditHash}`,
          "",
          "Notice: Secretariat/ExCo access has been automatically bypassed.",
          "Review exclusively inside the restricted Supervisory Board Vault."
        ].join("\n")
      }
    : {
        to: cfg.EMAIL_SECRETARIAT,
        subject: `📋 New Confidential Whistleblowing Report (${caseId})`,
        body: [
          "ORG GOVERNANCE PORTAL — NEW WHISTLEBLOWING INTAKE",
          "----------------------------------------------------------------------",
          `Case ID: ${caseId}`,
          `Timestamp (UTC): ${timestamp}`,
          `Category: ${category}`,
          `Urgency: ${urgency}`,
          `SHA-256 Audit Checksum: ${auditHash}`,
          "",
          "Please acknowledge receipt within 5 working days per governance policy."
        ].join("\n")
      };

  return { coiEval, caseId, targetSheetId, initialStatus, rowValues, mailOptions };
}

function routeWhistleblowingCase_(cfg, fullResponseId, timestamp, answers) {
  const plan = buildWhistleblowingPlan_(cfg, fullResponseId, timestamp, answers);
  const persistResult = persistGovernanceRow_(plan.targetSheetId, plan.caseId, plan.rowValues);

  if (!persistResult.inserted) {
    console.info(`Idempotency Guard: Skipped duplicate Track A submission (${plan.caseId}).`);
    return;
  }

  finalizeNotification_(
    cfg,
    persistResult,
    plan.caseId,
    plan.mailOptions,
    plan.initialStatus,
    "Track A",
    plan.coiEval
  );
}

function buildMediationPlan_(cfg, fullResponseId, timestamp, respondentEmail, answers) {
  const coiEval = evaluateCoiFailClosed_(answers["COI_Gate_Implicates_ExCo_Or_Secretariat"]);
  const isEscalated = coiEval.isEscalated;

  const principlesAck = formatAnswer_(answers["Cap620_Confidentiality_Ack"], "Confirmed");
  const disputeCategory = formatAnswer_(answers["Dispute_Category"], "Organizational Friction");
  const summary = formatAnswer_(answers["Dispute_Summary"]);
  const preferredSlot = formatAnswer_(answers["Preferred_Time_Slot"], "Flexible");

  const caseId = generateDeterministicCaseId_(isEscalated ? "MED-SUP-" : "MED-", fullResponseId);
  const auditHash = computeSha256_([caseId, timestamp, respondentEmail, disputeCategory].join("|"));

  const initialStatus = isEscalated
    ? formatInitialStatus_("Pending Supervisory Review", coiEval)
    : "Intake Scheduled | EMAIL_PENDING";

  const targetSheetId = isEscalated ? cfg.SHEET_SUPERVISORY_ID : cfg.SHEET_MEDIATION_ID;
  const rowValues = isEscalated
    ? [
        caseId,
        timestamp,
        disputeCategory,
        `Mediation Cross-Track Escalation (${coiEval.reason})`,
        summary,
        `Cap. 620 Ack: ${principlesAck} | Preferred Slot: ${preferredSlot}`,
        respondentEmail,
        initialStatus,
        auditHash
      ]
    : [
        caseId,
        timestamp,
        respondentEmail,
        principlesAck,
        disputeCategory,
        summary,
        preferredSlot,
        initialStatus,
        auditHash
      ];

  const mailOptions = isEscalated
    ? {
        to: cfg.EMAIL_SUPERVISORY_CHAIR,
        cc: cfg.EMAIL_LEGAL_ADVISOR,
        subject: `⚠️ [COI Escalation] Mediation Request Implicating Leadership (${caseId})`,
        body: [
          "CROSS-TRACK MEDIATION ESCALATION — SUPERVISORY BOARD REVIEW",
          "----------------------------------------------------------------------",
          `Case ID: ${caseId}`,
          `Routing Trigger: ${coiEval.reason}`,
          `Applicant: ${respondentEmail}`,
          `Category: ${disputeCategory}`,
          `SHA-256 Audit Checksum: ${auditHash}`,
          "",
          "Routed directly to the Supervisory Board Vault to preserve neutrality."
        ].join("\n")
      }
    : {
        to: cfg.EMAIL_SECRETARIAT,
        subject: `🤝 New Confidential Mediation Request (${caseId})`,
        body: [
          "CONFIDENTIAL MEDIATION INTAKE (CAP. 620 WITHOUT PREJUDICE)",
          "----------------------------------------------------------------------",
          `Case ID: ${caseId}`,
          `Applicant: ${respondentEmail}`,
          `Category: ${disputeCategory}`,
          `Preferred Slot: ${preferredSlot}`,
          `SHA-256 Audit Checksum: ${auditHash}`,
          "",
          "Reminder: Mediation records are strictly excluded from membership/personnel files."
        ].join("\n")
      };

  return { coiEval, caseId, targetSheetId, initialStatus, rowValues, mailOptions };
}

function routeMediationCase_(cfg, fullResponseId, timestamp, respondentEmail, answers) {
  const plan = buildMediationPlan_(cfg, fullResponseId, timestamp, respondentEmail, answers);
  const persistResult = persistGovernanceRow_(plan.targetSheetId, plan.caseId, plan.rowValues);

  if (!persistResult.inserted) {
    console.info(`Idempotency Guard: Skipped duplicate Track B submission (${plan.caseId}).`);
    return;
  }

  finalizeNotification_(
    cfg,
    persistResult,
    plan.caseId,
    plan.mailOptions,
    plan.initialStatus,
    "Track B",
    plan.coiEval
  );
}

/* ==========================================================================
 * 7. ISOLATED DAILY GOVERNANCE HEALTH CHECK (Retry + Stale Recovery + Audit)
 * ========================================================================== */

/**
 * Reconstructs actionable retry/recovery emails from Columns A-I without exposing raw narratives.
 */
function buildRetryMailOptions_(cfg, vault, row, isStaleRecovery) {
  const caseId = String(row[0] || "").trim();
  const tsStr = String(row[1] || "").trim();
  const status = String(row[7] || "").trim();
  const auditHash = String(row[8] || "N/A").trim();
  const retryTag = isStaleRecovery ? "Stale Recovery" : "Retry";
  const recoveryFootNote = isStaleRecovery
    ? "Recovery Note: Initial dispatch status remained unconfirmed past threshold; please disregard if already received."
    : "Action Required: Initial notification was deferred due to mail quota or transient error.";

  if (vault.type === ENGINE_CONSTANTS.VAULT_TYPES.SUP_VAULT) {
    const isMedEscalation = caseId.indexOf("MED-SUP-") === 0;
    const category = String(row[2] || "General").trim();
    const fieldLabel = isMedEscalation ? "Escalation Context" : "Urgency";
    const fieldValue = String(row[3] || "COI Escalation").trim();

    return {
      to: cfg.EMAIL_SUPERVISORY_CHAIR,
      cc: cfg.EMAIL_LEGAL_ADVISOR,
      subject: isMedEscalation
        ? `🔁⚠️ [${retryTag} | COI Escalation] Mediation Implicating Leadership (${caseId})`
        : `🔁🚨 [${retryTag} | COI Bypass Alert] High-Confidentiality Whistleblowing (${caseId})`,
      body: [
        `AUTOMATED NOTIFICATION ${retryTag.toUpperCase()} — COI ISOLATION ACTIVE`,
        "----------------------------------------------------------------------",
        `Case ID: ${caseId}`,
        `Vault: ${vault.name} (Secretariat Access Blocked)`,
        `Logged At (UTC): ${tsStr}`,
        `Category: ${category}`,
        `${fieldLabel}: ${fieldValue}`,
        `Current Status: ${status}`,
        `SHA-256 Audit Checksum: ${auditHash}`,
        "",
        recoveryFootNote,
        "Please review this isolated case promptly inside the Supervisory Board Vault."
      ].join("\n")
    };
  }

  if (vault.type === ENGINE_CONSTANTS.VAULT_TYPES.MED) {
    const applicant = String(row[2] || "Authenticated-Participant").trim();
    const disputeCategory = String(row[4] || "Organizational Friction").trim();
    const preferredSlot = String(row[6] || "Flexible").trim();

    return {
      to: cfg.EMAIL_SECRETARIAT,
      subject: `🔁🤝 [${retryTag}] Confidential Mediation Request (${caseId})`,
      body: [
        `AUTOMATED NOTIFICATION ${retryTag.toUpperCase()} — MEDIATION INTAKE (CAP. 620)`,
        "----------------------------------------------------------------------",
        `Case ID: ${caseId}`,
        `Logged At (UTC): ${tsStr}`,
        `Applicant: ${applicant}`,
        `Category: ${disputeCategory}`,
        `Preferred Slot: ${preferredSlot}`,
        `SHA-256 Audit Checksum: ${auditHash}`,
        "",
        recoveryFootNote,
        "Reminder: Mediation records are strictly excluded from membership/personnel files."
      ].join("\n")
    };
  }

  // Standard Secretariat Whistleblowing (WB_SEC)
  const category = String(row[2] || "General").trim();
  const urgency = String(row[3] || "Standard").trim();

  return {
    to: cfg.EMAIL_SECRETARIAT,
    subject: `🔁📋 [${retryTag}] Confidential Whistleblowing Report (${caseId})`,
    body: [
      `AUTOMATED NOTIFICATION ${retryTag.toUpperCase()} — WHISTLEBLOWING INTAKE`,
      "----------------------------------------------------------------------",
      `Case ID: ${caseId}`,
      `Logged At (UTC): ${tsStr}`,
      `Category: ${category}`,
      `Urgency: ${urgency}`,
      `SHA-256 Audit Checksum: ${auditHash}`,
      "",
      recoveryFootNote,
      "Please acknowledge receipt within 5 working days per governance policy."
    ].join("\n")
  };
}

function runGovernanceHealthCheck() {
  const cfg = getGovernanceConfig_(false);
  const props = PropertiesService.getScriptProperties();
  const nowMs = Date.now();
  const slaThresholdMs = ENGINE_CONSTANTS.SLA_MAX_PENDING_DAYS * 24 * 60 * 60 * 1000;
  const staleThresholdMs = ENGINE_CONSTANTS.STALE_PENDING_MINUTES * 60 * 1000;

  const vaults = [
    { name: "Secretariat_Cases", type: ENGINE_CONSTANTS.VAULT_TYPES.WB_SEC, id: cfg.SHEET_SECRETARIAT_ID },
    { name: "Supervisory_Board_Only_Cases", type: ENGINE_CONSTANTS.VAULT_TYPES.SUP_VAULT, id: cfg.SHEET_SUPERVISORY_ID },
    { name: "Mediation_Cases", type: ENGINE_CONSTANTS.VAULT_TYPES.MED, id: cfg.SHEET_MEDIATION_ID }
  ];

  const overdueAlerts = [];
  const permissionAlerts = [];
  const scanErrors = [];
  const staleRecoveries = [];
  let retriesSucceeded = 0;

  const priorReportFailure = props.getProperty(ENGINE_CONSTANTS.PROP_LAST_HEALTH_REPORT_FAILED);
  if (priorReportFailure) {
    scanErrors.push(`[META] Previous health report failed to deliver at: ${priorReportFailure}`);
  }

  vaults.forEach(vault => {
    // 1. Isolated file-level Drive sharing check
    try {
      const file = DriveApp.getFileById(vault.id);
      const access = file.getSharingAccess();
      if (access !== DriveApp.Access.PRIVATE) {
        permissionAlerts.push(
          `[CRITICAL] ${vault.name} file-level sharing is ${access} (expected PRIVATE)!`
        );
      }
    } catch (e) {
      permissionAlerts.push(`[WARN] Drive audit failed for ${vault.name}: ${e.message}`);
    }

    // 2. Isolated Sheet scan (one broken vault never aborts remaining vaults)
    try {
      const sheet = SpreadsheetApp.openById(vault.id).getSheets()[0];
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) return;

      const data = sheet.getRange(2, 1, lastRow - 1, 9).getValues();
      data.forEach((row, idx) => {
        const caseId = String(row[0] || "").trim();
        const tsStr = String(row[1] || "").trim();
        const status = String(row[7] || "").trim();
        const rowNum = idx + 2;

        if (!caseId) return;

        const createdMs = Date.parse(tsStr);
        const isExplicitRetry = status.indexOf("EMAIL_RETRY_NEEDED") !== -1;
        const isStalePending =
          status.indexOf("EMAIL_PENDING") !== -1 &&
          !isNaN(createdMs) &&
          nowMs - createdMs > staleThresholdMs;

        // Recover deferred retries AND stale EMAIL_PENDING rows (>15 min)
        if (isExplicitRetry || isStalePending) {
          const mailOptions = buildRetryMailOptions_(cfg, vault, row, isStalePending);
          const retryRes = dispatchNotificationWithQuotaGuard_(mailOptions);

          if (retryRes.sent) {
            const updatedStatus = isExplicitRetry
              ? status.replace("EMAIL_RETRY_NEEDED", "NOTIFIED_ON_RETRY")
              : status.replace("EMAIL_PENDING", "NOTIFIED_ON_STALE_RECOVERY");

            const saved = updateRowStatusWithRelocate_(sheet, rowNum, caseId, updatedStatus);
            if (saved) {
              retriesSucceeded += 1;
              if (isStalePending) staleRecoveries.push(`${vault.name} | ${caseId} (recovered)`);
            } else {
              scanErrors.push(`[ERROR] Status reconciliation failed after retry for ${vault.name} | ${caseId}`);
            }
          } else if (isStalePending) {
            // Escalate stalled EMAIL_PENDING to explicit retry state so it remains visible
            updateRowStatusWithRelocate_(
              sheet,
              rowNum,
              caseId,
              status.replace("EMAIL_PENDING", "EMAIL_RETRY_NEEDED")
            );
            staleRecoveries.push(`${vault.name} | ${caseId} (recovery deferred: ${retryRes.reason})`);
          }
        }

        // SLA aging check
        if (status.indexOf("Pending") !== -1 && !isNaN(createdMs) && nowMs - createdMs > slaThresholdMs) {
          const daysOld = Math.floor((nowMs - createdMs) / (24 * 60 * 60 * 1000));
          overdueAlerts.push(`${vault.name} | ${caseId} (${daysOld} days pending)`);
        }
      });
    } catch (err) {
      scanErrors.push(`[ERROR] Vault scan failed for ${vault.name}: ${err.message}`);
    }
  });

  let reportDelivered = true;
  if (
    permissionAlerts.length > 0 ||
    overdueAlerts.length > 0 ||
    scanErrors.length > 0 ||
    staleRecoveries.length > 0
  ) {
    const reportRes = dispatchNotificationWithQuotaGuard_({
      to: cfg.EMAIL_SUPERVISORY_CHAIR,
      cc: cfg.EMAIL_LEGAL_ADVISOR,
      subject: `🛡️ [OrgDemo Governance Health Report] Action Required`,
      body: [
        "DAILY GOVERNANCE HEALTH & CONTROL AUDIT",
        "----------------------------------------------------------------------",
        "1. File-Level Drive Access Audit:",
        permissionAlerts.length > 0 ? permissionAlerts.join("\n") : "All vaults verified PRIVATE.",
        "   (Scope Note: Checks file-level Drive sharing only; does not prove Shared Drive",
        "    inheritance or domain-level ACL restrictions.)",
        "",
        `2. Cases Pending > ${ENGINE_CONSTANTS.SLA_MAX_PENDING_DAYS} Days (SLA Watch):`,
        overdueAlerts.length > 0 ? overdueAlerts.join("\n") : "No SLA breaches detected.",
        "",
        `3. Stalled EMAIL_PENDING Recoveries (>${ENGINE_CONSTANTS.STALE_PENDING_MINUTES} mins):`,
        staleRecoveries.length > 0 ? staleRecoveries.join("\n") : "None.",
        "",
        "4. Vault Scan & Meta-Delivery Integrity Errors:",
        scanErrors.length > 0 ? scanErrors.join("\n") : "All 3 vaults scanned cleanly.",
        "",
        `5. Notification Retries / Recoveries Completed This Run: ${retriesSucceeded}`
      ].join("\n")
    });

    reportDelivered = reportRes.sent;
    if (reportDelivered) {
      if (priorReportFailure) {
        props.deleteProperty(ENGINE_CONSTANTS.PROP_LAST_HEALTH_REPORT_FAILED);
      }
    } else {
      const failStamp = `${new Date().toISOString()} (${reportRes.reason})`;
      props.setProperty(ENGINE_CONSTANTS.PROP_LAST_HEALTH_REPORT_FAILED, failStamp);
      console.error(`CRITICAL: Governance Health Report failed to send: ${failStamp}`);
    }
  }

  console.info(
    `Health Check Complete | PermAlerts=${permissionAlerts.length} | Overdue=${overdueAlerts.length} | Stale=${staleRecoveries.length} | ScanErrors=${scanErrors.length} | Retries=${retriesSucceeded} | ReportSent=${reportDelivered}`
  );
}

/* ==========================================================================
 * 8. COMPREHENSIVE UNIT TEST HARNESS (Pure Dry-Run — Zero Sheet/Mail Mutation)
 * ========================================================================== */

function testGovernanceLogicUnit() {
  // Suite 1: Fail-Closed COI Evaluator
  const coiCases = [
    { input: "否（一般會務或職員事宜）", expectEsc: false, expectReason: "EXPLICIT_NO_COI" },
    { input: "No - standard matter", expectEsc: false, expectReason: "EXPLICIT_NO_COI" },
    { input: "是（涉及理事會、秘書處或高層管理人員）", expectEsc: true, expectReason: "EXPLICIT_COI_DECLARED" },
    { input: "Yes, involves ExCo", expectEsc: true, expectReason: "EXPLICIT_COI_DECLARED" },
    { input: "是否涉及尚不確定", expectEsc: true, expectReason: "FAIL_CLOSED_UNRECOGNIZED_OPTION" },
    { input: "", expectEsc: true, expectReason: "FAIL_CLOSED_MISSING_COI_FIELD" }
  ];
  coiCases.forEach((tc, i) => {
    const res = evaluateCoiFailClosed_(tc.input);
    if (res.isEscalated !== tc.expectEsc || res.reason !== tc.expectReason) {
      throw new Error(`COI Test #${i + 1} FAILED for "${tc.input}": got ${JSON.stringify(res)}`);
    }
  });

  // Suite 2: Deterministic 64-bit CaseID stability & length
  const id1 = generateDeterministicCaseId_("WB-SUP-", "resp-abc-12345");
  const id2 = generateDeterministicCaseId_("WB-SUP-", "resp-abc-12345");
  const id3 = generateDeterministicCaseId_("WB-SUP-", "resp-abc-99999");
  if (id1 !== id2 || id1 === id3 || id1.length !== "WB-SUP-".length + 16) {
    throw new Error(`CaseID Test FAILED: id1=${id1}, id2=${id2}, id3=${id3}`);
  }

  // Suite 3: formatAnswer_ edge cases
  if (
    formatAnswer_(["A", " B "], "fb") !== "A; B" ||
    formatAnswer_(null, "Anonymous") !== "Anonymous" ||
    formatAnswer_("   ", "Fallback") !== "Fallback"
  ) {
    throw new Error("formatAnswer_ Test FAILED");
  }

  // Suite 4: Pure dry-run routing, rowValues payload & retry email template assertions
  const mockCfg = {
    SHEET_SECRETARIAT_ID: "MOCK_SEC",
    SHEET_SUPERVISORY_ID: "MOCK_SUP",
    SHEET_MEDIATION_ID: "MOCK_MED",
    EMAIL_SECRETARIAT: "sec@mock.local",
    EMAIL_SUPERVISORY_CHAIR: "sup@mock.local",
    EMAIL_LEGAL_ADVISOR: "legal@mock.local"
  };

  const wbCoiPlan = buildWhistleblowingPlan_(mockCfg, "resp-001", "2026-12-04T00:00:00.000Z", {
    Category: "濫用會務名義離崗",
    COI_Gate_Implicates_ExCo_Or_Secretariat: "是（涉及理事會、秘書處或高層管理人員）",
    Urgency: "高",
    Incident_Details: "Mock detail"
  });
  if (
    wbCoiPlan.targetSheetId !== "MOCK_SUP" ||
    wbCoiPlan.mailOptions.to !== "sup@mock.local" ||
    wbCoiPlan.caseId.indexOf("WB-SUP-") !== 0 ||
    wbCoiPlan.rowValues[0] !== wbCoiPlan.caseId ||
    wbCoiPlan.rowValues[7] !== "Pending Review (COI_ISOLATED) | EMAIL_PENDING"
  ) {
    throw new Error("Track A COI Routing & Payload Dry-Run FAILED");
  }

  const medStdPlan = buildMediationPlan_(mockCfg, "resp-002", "2026-12-04T00:00:00.000Z", "m@mock.local", {
    Cap620_Confidentiality_Ack: ["同意"],
    COI_Gate_Implicates_ExCo_Or_Secretariat: "否（由秘書處或認可調解員安排調解）",
    Dispute_Category: "委員會協作分歧",
    Dispute_Summary: "Mock dispute"
  });
  if (
    medStdPlan.targetSheetId !== "MOCK_MED" ||
    medStdPlan.mailOptions.to !== "sec@mock.local" ||
    medStdPlan.caseId.indexOf("MED-") !== 0 ||
    medStdPlan.rowValues[0] !== medStdPlan.caseId ||
    medStdPlan.rowValues[7] !== "Intake Scheduled | EMAIL_PENDING"
  ) {
    throw new Error("Track B Standard Routing & Payload Dry-Run FAILED");
  }

  // Suite 5: Dynamic retry template label verification (Track A Urgency vs Track B Escalation Context)
  const supVault = { name: "Supervisory_Board_Only_Cases", type: ENGINE_CONSTANTS.VAULT_TYPES.SUP_VAULT };
  const retryWb = buildRetryMailOptions_(mockCfg, supVault, wbCoiPlan.rowValues, true);
  if (retryWb.body.indexOf("Urgency: 高") === -1 || retryWb.subject.indexOf("Stale Recovery") === -1) {
    throw new Error("Retry Template Test FAILED for Track A SUP_VAULT");
  }

  console.info("✅ 全部 5 大單元測試組（COI / 64-bit CaseID / 格式化 / 雙軌 Payload / 重試模板）全數通過！");
}
