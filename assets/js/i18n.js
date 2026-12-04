"use strict";

window.SPEAKUP_ORG_I18N = {
  "zh-HK": {
    pageTitle: "OrgDemo-SpeakUp-Mediation | 社團與機構保密舉報及調解雙軌治理參考原型",
    repoBadge: "OrgDemo-SpeakUp-Mediation · 參考實作 v2.2",
    langToggle: "English",
    heroTitle: "社團與機構保密舉報及調解雙軌治理參考原型",
    heroSubtitle: "專為工會、商會、專業學會、學校校董會及非牟利機構設計的零授權雲端權限隔離與防篡改審計示範（Google Workspace 參考實作）",
    pills: [
      "控制項對齊：ISO 37002 吹哨公正性原則",
      "對齊香港 PDPO DPP4 零明文日誌控制",
      "對齊《調解條例》第 620 章保密原則",
      "SHA-256 防篡改偵測雜湊鏈",
      "零 AI 確定性規則引擎"
    ],
    panelIntakeTitle: "1. 雙軌表單提交與 Fail-Closed 利益衝突閘門模擬",
    lblTrack: "選擇前端提交通道（Google Forms）",
    lblCoi: "【利益衝突關鍵閘門】是否涉及理事會、秘書處或高層管理人員？",
    lblCategory: "事件性質／調解爭議類別",
    lblSummary: "事件簡述（脫敏測試，上限 200 字）",
    defaultRemark: "反映個別幹事懷疑借出席會務會議為名處理私人事務",
    btnRun: "執行確定性分流引擎與 SHA-256 存證",
    panelRbacTitle: "2. 理監事分權與 Google Drive 隔離視角",
    tabs: {
      REPORTER: "舉報／申請人",
      SECRETARIAT: "秘書處／理事會",
      SUPERVISORY: "監事會主席",
      LEGAL: "義務法律顧問"
    },
    thResource: "受控 Google Drive 隔離庫（Vault）",
    thAccess: "當前切換角色之實際權限",
    resSec: "📂 01_Secretariat_Vault（一般舉報）",
    resSup: "🔒 02_Supervisory_Board_Vault（COI 高層機密）",
    resMed: "🤝 03_Mediation_Vault（第 620 章中立調解）",
    panelAuditTitle: "3. SHA-256 防篡改偵測雜湊鏈與通知狀態機模擬",
    btnVerify: "🔍 驗證雜湊鏈完整性",
    btnTamper: "🧪 模擬竄改第 2 列狀態（測試偵測）",
    btnRestore: "♻️ 還原第 2 列原始紀錄",
    auditHeaders: {
      caseId: "案件編號（64-bit）",
      track: "通道與觸發原因",
      vault: "目標隔離庫",
      status: "通知狀態機",
      prevHash: "前序指紋",
      rowHash: "本列指紋（SHA-256）"
    },
    tracks: {
      WB: "Demo-Form-01：誠信舉報與會務違規反映（不收集電郵＝匿名）",
      MED: "Demo-Form-02：保密會務／職場調解預約（第 620 章閘門＋實名）"
    },
    coiOptions: {
      NO: "否 — 一般會務或職員事宜（派發至秘書處／認可調解員）",
      YES: "是 — 涉及理事會或秘書處高層（繞過秘書處直送監事會）",
      AMBIGUOUS: "⚠️ 異常／缺漏選項（測試 Fail-Closed 安全失效自動隔離）"
    },
    categories: {
      CAT1: "濫用會務名義離崗／利益衝突",
      CAT2: "會務採購或資助審批操守疑慮",
      CAT3: "委員會與會員／職員協作分歧調解"
    },
    perms: {
      reporterZero: "🔒 無後台存取權（僅可透過表單提交）",
      secOk: "✅ 可讀取／編輯（常規處理）",
      secBlocked: "🔒 獨立受限資料夾隔離（完全無權限）",
      supAudit: "👁️ 監察唯讀（可稽核 SLA 與雜湊）",
      supFull: "✅ 完全控制（監事會專屬機密庫）",
      legalZero: "🔒 無權限（最小權限隔離）",
      legalFull: "✅ 受邀覆核（COI 獨立法律意見）"
    },
    trackLabels: {
      SYSTEM_INIT: "系統初始化",
      WB_STD: "通道 A · EXPLICIT_NO_COI",
      WB_COI: "通道 A · EXPLICIT_COI_DECLARED",
      WB_FAIL_CLOSED: "通道 A · FAIL_CLOSED_UNRECOGNIZED",
      MED_STD: "通道 B · 第 620 章常規調解",
      MED_COI: "通道 B · 跨軌 COI 升級",
      MED_FAIL_CLOSED: "通道 B · FAIL_CLOSED_UPGRADE"
    },
    vaultLabels: {
      ALL: "全部 3 個隔離庫",
      SEC: "Secretariat_Cases",
      SUP: "Supervisory_Board_Only",
      MED: "Mediation_Cases"
    },
    statusLabels: {
      INIT_READY: "ENGINE_READY",
      NOTIFIED: "Pending Review | NOTIFIED",
      COI_NOTIFIED: "Pending (COI_ISOLATED) | NOTIFIED",
      MED_NOTIFIED: "Intake Scheduled | NOTIFIED",
      TAMPERED_STATUS: "CLOSED_NO_ACTION（遭未授權竄改）"
    },
    chainStatus: {
      intact: (n) => `✅ 雜湊鏈完整無損（已驗證 ${n} 筆 SHA-256 紀錄）`,
      tampered: (row) => `🚨 偵測到竄改！第 ${row} 列內容與 SHA-256 指紋不符`,
      brokenPrev: (row) => `🚨 雜湊鏈斷裂！第 ${row} 列前序指紋不匹配`
    },
    notifications: {
      reporterTitle: (caseId, isAnon) => isAnon
        ? `✅ 匿名舉報已安全收妥（系統已生成隔離案號 ${caseId}）`
        : `✅ 調解預約已收妥（案號 ${caseId} — 依第 620 章保密處理）`,
      reporterDesc: (isCoi) => isCoi
        ? "因事件觸發利益衝突隔離（或 Fail-Closed 保護），系統已自動繞過秘書處並直送監事會與義務法律顧問，您的紀錄不會對秘書處可見。"
        : "系統已完成 SHA-256 防篡改存證並通知專責處理人；執行日誌全程不留存明文內容。",
      secBlockedTitle: "🔕 秘書處／理事會端無任何通知（COI 自動隔離生效）",
      secBlockedDesc: "此個案涉及理事會或秘書處高層（或觸發 Fail-Closed 安全失效規則），Google Apps Script 已強制寫入 Supervisory_Board_Only_Cases，秘書處無讀取權限亦無電郵通知。",
      secNormalTitle: (caseId, isMed) => isMed
        ? `🤝 新保密調解預約通知（${caseId}）`
        : `📋 新保密舉報通知（${caseId} — 秘書處專責跟進）`,
      secNormalDesc: (cat, summary) => `[${cat}] ${summary}（提醒：請於 5 個工作天內受理，逾期將觸發每日健康檢查 SLA 警報）`,
      supCoiTitle: (caseId, isFailClosed) => isFailClosed
        ? `🚨 [Fail-Closed 安全失效隔離] 高層機密個案（${caseId}）`
        : `🚨 [COI Bypass 告警] 監事會與義務法律顧問隔離通知（${caseId}）`,
      supCoiDesc: (cat, summary) => `[${cat}] ${summary} — 已自動隔離秘書處存取，並同步副本通知義務法律顧問。`,
      supAuditTitle: (caseId) => `👁️ 監事會常規監察視角（最新案號 ${caseId}）`,
      supAuditDesc: "此個案未觸發 COI 隔離，正由秘書處／認可調解員跟進；監事會可於每日 09:00 健康檢查報告監控 SLA 進度與 Drive 權限狀態。",
      legalStandbyTitle: "⚖️ 義務法律顧問待命視角（無 COI 升級告警）",
      legalStandbyDesc: "依最小權限原則，義務法律顧問僅在個案觸發 COI 隔離或跨軌升級時才收到告警與查閱授權。"
    },
    metaPrefix: {
      vault: "目標庫",
      hash: "SHA-256 指紋",
      recipient: "收件人"
    },
    footerCredit: "OrgDemo-SpeakUp-Mediation · 社團與機構管治開源參考實作 · 非官方認證之架構示範原型",
    footerLinks: {
      repo: "GitHub 儲存庫",
      compliance: "法規適用與非 AI 豁免說明",
      security: "安全政策與免責邊界",
      pow: "實測驗證報告"
    }
  },
  en: {
    pageTitle: "OrgDemo-SpeakUp-Mediation | Organizational Whistleblowing & Mediation Reference Prototype",
    repoBadge: "OrgDemo-SpeakUp-Mediation · Reference v2.2",
    langToggle: "繁體中文",
    heroTitle: "Organizational Whistleblowing & Mediation Dual-Track Governance Prototype",
    heroSubtitle: "Zero-license Google Workspace reference implementation for Unions, Chambers, Associations, Schools, and NGOs with Fail-Closed COI isolation and SHA-256 audit logging.",
    pills: [
      "Control-Mapped: ISO 37002 Impartiality",
      "Aligned: HK PDPO DPP4 Zero-Plaintext Logs",
      "Aligned: HK Mediation Ord. Cap. 620",
      "SHA-256 Tamper-Evident Hash Chain",
      "Non-AI Deterministic Rule Engine"
    ],
    panelIntakeTitle: "1. Dual-Track Intake & Fail-Closed COI Gate Simulator",
    lblTrack: "Select Front-End Intake Channel (Google Forms)",
    lblCoi: "[COI Gate] Does this matter implicate ExCo, Secretariat, or Senior Leadership?",
    lblCategory: "Case Category / Dispute Type",
    lblSummary: "Sanitized Summary (Max 200 chars)",
    defaultRemark: "Concern regarding misuse of official committee meeting leave for personal errands",
    btnRun: "Run Deterministic Routing Engine & SHA-256 Digest",
    panelRbacTitle: "2. Board Separation of Duties & Google Drive Vault Isolation",
    tabs: {
      REPORTER: "Reporter / Applicant",
      SECRETARIAT: "Secretariat / ExCo",
      SUPERVISORY: "Supervisory Chair",
      LEGAL: "Hon. Legal Advisor"
    },
    thResource: "Controlled Google Drive Vault",
    thAccess: "Effective Access for Selected Role",
    resSec: "📂 01_Secretariat_Vault (Standard Reports)",
    resSup: "🔒 02_Supervisory_Board_Vault (COI Isolated)",
    resMed: "🤝 03_Mediation_Vault (Cap. 620 Mediation)",
    panelAuditTitle: "3. SHA-256 Tamper-Evident Audit Chain & Notification State Machine",
    btnVerify: "🔍 Verify Hash Chain Integrity",
    btnTamper: "🧪 Simulate Tampering on Row 2",
    btnRestore: "♻️ Restore Original Row 2",
    auditHeaders: {
      caseId: "Case ID (64-bit)",
      track: "Track & Trigger",
      vault: "Target Vault",
      status: "Notification State",
      prevHash: "Prev Digest",
      rowHash: "Row Digest (SHA-256)"
    },
    tracks: {
      WB: "Demo-Form-01: Confidential Whistleblowing (Collect Email = OFF)",
      MED: "Demo-Form-02: Confidential Mediation Booking (Cap. 620 Gate + Auth)"
    },
    coiOptions: {
      NO: "No — Standard organizational matter (Route to Secretariat / Mediator)",
      YES: "Yes — Implicates ExCo or Secretariat (Bypass & isolate to Supervisory Board)",
      AMBIGUOUS: "⚠️ Missing / Unrecognized Option (Test Fail-Closed Auto-Isolation)"
    },
    categories: {
      CAT1: "Misuse of Official Duty Leave / Conflict of Interest",
      CAT2: "Procurement or Grant Approval Integrity Breach",
      CAT3: "Committee & Member / Staff Collaboration Dispute"
    },
    perms: {
      reporterZero: "🔒 Zero Backend Access (Form Intake Only)",
      secOk: "✅ Read / Edit (Standard Handling)",
      secBlocked: "🔒 Isolated Private Folder (Zero Access)",
      supAudit: "👁️ Audit Read-Only (SLA & Hash Oversight)",
      supFull: "✅ Full Control (Supervisory Vault)",
      legalZero: "🔒 Zero Access (Least Privilege)",
      legalFull: "✅ Authorized Review (Independent COI Counsel)"
    },
    trackLabels: {
      SYSTEM_INIT: "System Init",
      WB_STD: "Track A · EXPLICIT_NO_COI",
      WB_COI: "Track A · EXPLICIT_COI_DECLARED",
      WB_FAIL_CLOSED: "Track A · FAIL_CLOSED_UNRECOGNIZED",
      MED_STD: "Track B · Cap. 620 Standard",
      MED_COI: "Track B · Cross-Track COI Escalation",
      MED_FAIL_CLOSED: "Track B · FAIL_CLOSED_UPGRADE"
    },
    vaultLabels: {
      ALL: "All 3 Isolated Vaults",
      SEC: "Secretariat_Cases",
      SUP: "Supervisory_Board_Only",
      MED: "Mediation_Cases"
    },
    statusLabels: {
      INIT_READY: "ENGINE_READY",
      NOTIFIED: "Pending Review | NOTIFIED",
      COI_NOTIFIED: "Pending (COI_ISOLATED) | NOTIFIED",
      MED_NOTIFIED: "Intake Scheduled | NOTIFIED",
      TAMPERED_STATUS: "CLOSED_NO_ACTION (Unauthorized Edit)"
    },
    chainStatus: {
      intact: (n) => `✅ Hash chain intact (${n} SHA-256 records verified)`,
      tampered: (row) => `🚨 Tampering detected! Row ${row} does not match its SHA-256 digest`,
      brokenPrev: (row) => `🚨 Chain broken! Row ${row} previous digest mismatch`
    },
    notifications: {
      reporterTitle: (caseId, isAnon) => isAnon
        ? `✅ Anonymous Report Recorded (${caseId})`
        : `✅ Mediation Request Recorded (${caseId} — Cap. 620 Confidential)`,
      reporterDesc: (isCoi) => isCoi
        ? "Because COI isolation (or Fail-Closed protection) was triggered, your submission bypassed the Secretariat and routed directly to the Supervisory Board Vault."
        : "Your submission has been sealed with a SHA-256 digest and routed to the assigned handler with zero plaintext execution logging.",
      secBlockedTitle: "🔕 No Alert Sent to Secretariat / ExCo (COI Bypass Active)",
      secBlockedDesc: "This case implicated ExCo/Secretariat leadership (or triggered Fail-Closed protection). Apps Script isolated it in Supervisory_Board_Only_Cases with zero Secretariat visibility.",
      secNormalTitle: (caseId, isMed) => isMed
        ? `🤝 New Confidential Mediation Request (${caseId})`
        : `📋 New Confidential Whistleblowing Report (${caseId})`,
      secNormalDesc: (cat, summary) => `[${cat}] ${summary} (SLA Watch: Acknowledge within 5 working days or trigger daily health-check escalation.)`,
      supCoiTitle: (caseId, isFailClosed) => isFailClosed
        ? `🚨 [Fail-Closed Isolation Alert] High-Confidentiality Case (${caseId})`
        : `🚨 [COI Bypass Alert] Supervisory Board & Legal Advisor Notice (${caseId})`,
      supCoiDesc: (cat, summary) => `[${cat}] ${summary} — Secretariat access blocked; Honorary Legal Advisor copied automatically.`,
      supAuditTitle: (caseId) => `👁️ Supervisory Oversight View (Latest: ${caseId})`,
      supAuditDesc: "Standard case handled by Secretariat / Mediator. Supervisory Board monitors 5-day SLA aging and Drive privacy via the daily 09:00 health check.",
      legalStandbyTitle: "⚖️ Honorary Legal Advisor Standby (No COI Escalation)",
      legalStandbyDesc: "Per least-privilege controls, the Honorary Legal Advisor is alerted and granted access only when COI isolation or cross-track escalation is triggered."
    },
    metaPrefix: {
      vault: "Target Vault",
      hash: "SHA-256 Digest",
      recipient: "Recipient"
    },
    footerCredit: "OrgDemo-SpeakUp-Mediation · Open-Source Organizational Governance Reference Prototype · Non-Certified Demo",
    footerLinks: {
      repo: "GitHub Repository",
      compliance: "Regulatory Scope & Non-AI Notice",
      security: "Security Policy & Disclaimers",
      pow: "Proof of Work"
    }
  }
};
