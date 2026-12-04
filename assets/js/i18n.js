"use strict";

window.SPEAKUP_ORG_I18N = {
  "zh-HK": {
    pageTitle: "OrgDemo-SpeakUp-Mediation | 學校、社團及機構「保密舉報與中立調解」雙軌示範平台",
    repoBadge: "OrgDemo-SpeakUp-Mediation · 互動示範 v2.2",
    langToggle: "English",
    heroTitle: "學校及機構「保密舉報與中立調解」雙軌示範平台",
    heroSubtitle: "完全運用現有 Google Workspace（零額外軟件費），讓教職員或會員安心反映問題、預約中立調解；一旦涉及管理層，系統自動繞過日常行政部，直送獨立監察組保密跟進。",
    pills: [
      "🔒 支援不記名舉報",
      "🛡️ 涉高層自動避嫌隔離",
      "🤝 調解不入人事／會員檔案",
      "🧾 電子防竄改紀錄封條",
      "⚙️ 純規則分流・零 AI 風險"
    ],
    guideTitle: "👋 30 秒看懂：這套系統如何保護同事與機構？",
    guideCards: [
      {
        title: "1. 反映涉及高層，不怕被「自己人」攔截",
        desc: "當勾選事件涉及管理層或行政部時，系統會自動把紀錄鎖進「獨立監察資料夾」，日常行政部完全看不到，亦不會收到通知。"
      },
      {
        title: "2. 日常磨擦可先約「中立調解」，不留案底",
        desc: "並非所有分歧都要變成正式投訴。同事可預約保密調解協商溝通，紀錄獨立存放，不會寫入個人人事或表現評核檔案。"
      },
      {
        title: "3. 每份紀錄附帶「電子封條」，防事後偷改",
        desc: "表格一經提交即自動產生防竄改電子指紋；即使日後交接或換屆，若有人偷偷修改處理結果，系統檢查時會即時亮紅燈識破。"
      }
    ],
    presetLabel: "🎯 不必填表，按一下立即體驗三種常見校園／機構情境：",
    presets: {
      normal: "📋 情境 A：一般事務反映",
      coi: "🚨 情境 B：舉報涉及高層（看自動避嫌！）",
      med: "🤝 情境 C：預約保密調解"
    },
    presetSummaries: {
      normal: "反映活動物資採購報價單據欠缺覆核簽署，建議檢視流程",
      coi: "反映個別管理人員懷疑在招標評審中未申報與供應商的私人關係",
      med: "希望安排中立調解，就跨部門工作分工與會議溝通誤解達成共識"
    },
    panelIntakeTitle: "1. 模擬提交（放心試用，不會上傳任何真實資料）",
    lblTrack: "想使用哪個通道？",
    lblCoi: "【避嫌把關】事件是否涉及行政部、管理層或理事會？",
    lblCategory: "事件性質／需要協助的範疇",
    lblSummary: "事件簡述（範例文字，可自行修改測試）",
    defaultRemark: "反映個別管理人員懷疑在招標評審中未申報與供應商的私人關係",
    btnRun: "模擬提交，看看系統如何自動分流 →",
    panelRbacTitle: "2. 誰看得到這份紀錄？（自動權限隔離預覽）",
    roleHint: "👆 點擊下方不同身份，感受「涉高層個案連行政組都看不到」的效果：",
    tabs: {
      REPORTER: "提交人（同事／會員）",
      SECRETARIAT: "行政組／秘書處",
      SUPERVISORY: "獨立監察組／監事會",
      LEGAL: "義務法律顧問"
    },
    thResource: "雲端隔離資料夾（Google Drive）",
    thAccess: "目前選取身份可否查閱？",
    resSec: "📂 一般事務資料夾（Secretariat）",
    resSup: "🔒 獨立監察機密資料夾（Supervisory）",
    resMed: "🤝 保密調解專用資料夾（Mediation）",
    panelAuditTitle: "3. 電子防竄改紀錄簿（如果有人事後偷改紀錄，會怎樣？）",
    auditExplain: "每宗個案寫入時，系統都會產生一組像「銀行防偽收據」的電子封條（SHA-256 指紋）。按下方的紅色按鈕模擬有人偷偷竄改第 2 筆紀錄，看看系統如何即時亮紅燈識破！",
    btnVerify: "🔍 立即核對全部電子封條",
    btnTamper: "🧪 模擬有人偷改第 2 筆紀錄（測試識破）",
    btnRestore: "♻️ 還原第 2 筆原始紀錄",
    auditHeaders: {
      caseId: "案件編號",
      track: "通道與自動判斷",
      vault: "存放資料夾",
      status: "處理與通知狀態",
      prevHash: "上一筆封條",
      rowHash: "本筆電子封條（SHA-256）"
    },
    tracks: {
      WB: "匿名舉報／違規反映（不收集電郵，保護身份）",
      MED: "預約中立調解（協商溝通，依《調解條例》保密）"
    },
    coiOptions: {
      NO: "否 — 一般日常事務（交由行政組／秘書處跟進）",
      YES: "是 — 涉及管理層／理事會（自動繞過行政組，直送獨立監察組）",
      AMBIGUOUS: "⚠️ 異常／未填寫（測試安全保護：有疑問一律交由監察組）"
    },
    categories: {
      CAT1: "懷疑利益衝突或公器私用",
      CAT2: "採購、招標或活動撥款操守疑慮",
      CAT3: "部門／同事協作溝通磨擦（申請調解）"
    },
    perms: {
      reporterZero: "🔒 不能進入後台（僅透過表單提交，確保私隱）",
      secOk: "✅ 可查閱及跟進（日常專責處理）",
      secBlocked: "🚫 完全看不到（權限已鎖死，防止利益衝突）",
      supAudit: "👁️ 監察唯讀（可抽查進度及核對電子封條）",
      supFull: "✅ 專屬查閱權（獨立監察組保密跟進）",
      legalZero: "🔒 無權限（無須接觸一般日常個案）",
      legalFull: "✅ 受邀覆核（僅在涉高層案件提供獨立意見）"
    },
    trackLabels: {
      SYSTEM_INIT: "系統啟動基準",
      WB_STD: "匿名舉報 · 常規分流",
      WB_COI: "匿名舉報 · 涉高層自動避嫌",
      WB_FAIL_CLOSED: "匿名舉報 · 異常安全鎖隔離",
      MED_STD: "中立調解 · 第 620 章保密通道",
      MED_COI: "中立調解 · 涉高層升級避嫌",
      MED_FAIL_CLOSED: "中立調解 · 異常安全鎖隔離"
    },
    vaultLabels: {
      ALL: "全部 3 個隔離資料夾",
      SEC: "一般事務資料夾",
      SUP: "獨立監察機密資料夾",
      MED: "保密調解專用資料夾"
    },
    statusLabels: {
      INIT_READY: "系統就緒",
      NOTIFIED: "待跟進 · 已通知行政組",
      COI_NOTIFIED: "已避嫌隔離 · 已通知監察組",
      MED_NOTIFIED: "已安排初步接洽 · 已通知調解員",
      TAMPERED_STATUS: "無須跟進（遭人未經授權偷改！）"
    },
    chainStatus: {
      intact: (n) => `✅ 全部 ${n} 筆電子封條吻合，紀錄從未被改動`,
      tampered: (row) => `🚨 警報！第 ${row} 筆紀錄內容與電子封條不符（已被偷改！）`,
      brokenPrev: (row) => `🚨 警報！第 ${row} 筆與上一筆電子封條斷裂`
    },
    notifications: {
      reporterTitle: (caseId, isAnon) => isAnon
        ? `✅ 你的匿名反映已安全收妥（編號：${caseId}）`
        : `✅ 你的保密調解預約已收妥（編號：${caseId}）`,
      reporterDesc: (isCoi) => isCoi
        ? "因事件涉及管理層（或觸發安全避嫌保護），系統已自動繞過日常行政部，直接交由獨立監察組與義務法律顧問跟進，行政部不會看到這份紀錄。"
        : "系統已為此紀錄加上防竄改電子封條並通知專責同事跟進；後台執行紀錄絕不留存你的填寫明文。",
      secBlockedTitle: "🔕 行政組／秘書處完全收不到通知（自動避嫌生效！）",
      secBlockedDesc: "因為這宗個案涉及管理層或行政部，系統已自動把資料鎖進獨立監察機密資料夾——行政組既收不到電郵，在雲端硬碟亦看不到檔案。",
      secNormalTitle: (caseId, isMed) => isMed
        ? `🤝 收到新保密調解預約（編號：${caseId}）`
        : `📋 收到新日常反映個案（編號：${caseId}）`,
      secNormalDesc: (cat, summary) => `類別：${cat}｜摘要：${summary}（系統提醒：須於 5 個工作天內受理，逾期會自動發送進度提醒。）`,
      supCoiTitle: (caseId, isFailClosed) => isFailClosed
        ? `🚨 [安全保護自動轉介] 表格避嫌欄異常，已先鎖入監察資料夾（${caseId}）`
        : `🚨 [涉高層自動避嫌告警] 請獨立監察組保密跟進（${caseId}）`,
      supCoiDesc: (cat, summary) => `類別：${cat}｜摘要：${summary} — 系統已自動阻隔行政部存取，並同步副本通知義務法律顧問。`,
      supAuditTitle: (caseId) => `👁️ 獨立監察組抽查視角（最新編號：${caseId}）`,
      supAuditDesc: "此個案不涉及管理層，現由行政組或認可調解員依常規處理；監察組每日上午 9 時會收到健康報告，監督有否超時未處理。",
      legalStandbyTitle: "⚖️ 義務法律顧問目前無須介入（常規個案）",
      legalStandbyDesc: "按「最小權限」保護原則，只有當個案涉及管理層利益衝突時，系統才會授權及通知義務法律顧問提供獨立意見。"
    },
    metaPrefix: {
      vault: "存放位置",
      hash: "電子封條指紋",
      recipient: "通知對象"
    },
    techSummary: "🔧 給資訊科技、法團校董會及管治稽核人員：技術控制與法規邊界摘要（點擊展開）",
    techItems: [
      "確定性零 AI 架構（Non-AI Scope-Out）：後端引擎（gas/Code.gs v2.2）完全採用規則式條件分流，不含任何 AI／LLM 推論或自動化評分，不適用歐盟 AI 法案（EU AI Act）及 ISO/IEC 42001。",
      "安全失效避嫌機制（Fail-Closed COI — 對齊 ISO 37002 原則）：僅明確回覆「否／No」才歸常規處理；任何「是」、欄位缺漏或遭改動之未知選項一律強制隔離至獨立監察機密庫。",
      "私隱與法定調解控制對齊：執行日誌全程不輸出表單明文（對齊香港《個人資料（私隱）條例》DPP4）；調解表單設《調解條例》（第 620 章）保密確認閘門並與人事／會員檔案實體分離。",
      "可靠性與最小權限：實作 LockService 快速失敗併發鎖、64-bit 確定性案號去重、每日健康檢查補發電郵、行偏移自動重定位，並於 appsscript.json 將 Drive 權限收斂為唯讀稽核（drive.readonly）。"
    ],
    techDisclaimer: "非認證聲明：開源軟件技術控制不等同於取得 ISO 認證或法定合規保證。實際採用機構仍須自行制定私隱聲明（PICS）、設定資料夾權限及執行人工獨立覆核。",
    footerCredit: "OrgDemo-SpeakUp-Mediation · 學校、社團及機構管治開源示範原型 · 本頁僅於瀏覽器本機模擬運作",
    footerLinks: {
      repo: "GitHub 程式碼庫",
      compliance: "法規適用與非 AI 豁免說明",
      security: "安全政策與免責邊界",
      pow: "實測驗證報告"
    }
  },
  en: {
    pageTitle: "OrgDemo-SpeakUp-Mediation | Confidential Speak-Up & Neutral Mediation Demo",
    repoBadge: "OrgDemo-SpeakUp-Mediation · Interactive Demo v2.2",
    langToggle: "繁體中文",
    heroTitle: "Confidential Speak-Up & Neutral Mediation Dual-Track Demo",
    heroSubtitle: "Built entirely on existing Google Workspace (zero extra license fees) so staff or members can report concerns anonymously or book neutral mediation. If leadership is implicated, the system automatically bypasses daily administration and routes directly to independent oversight.",
    pills: [
      "🔒 Anonymous Reporting",
      "🛡️ Auto Leadership Bypass",
      "🤝 Separate from HR Files",
      "🧾 Tamper-Evident Seal",
      "⚙️ Rule-Based · Zero AI"
    ],
    guideTitle: "👋 30-Second Overview: How Does This Protect Colleagues?",
    guideCards: [
      {
        title: "1. Leadership Concerns Bypass Daily Admin",
        desc: "When a report involves management or the secretariat, it is locked inside an Independent Oversight folder—daily administration gets zero access and zero notification."
      },
      {
        title: "2. Early Neutral Mediation, Off Your HR Record",
        desc: "Not every workplace friction needs a formal complaint. Colleagues can book confidential mediation stored separately from personnel or appraisal files."
      },
      {
        title: "3. Digital Tamper-Evident Seal on Every Record",
        desc: "Each submission gets a unique digital fingerprint (SHA-256). If someone quietly alters a record later, verification flags it in red immediately."
      }
    ],
    presetLabel: "🎯 Try a real-world school or organizational scenario in one click:",
    presets: {
      normal: "📋 Case A: Routine Concern",
      coi: "🚨 Case B: Report Involves Leadership (See Bypass!)",
      med: "🤝 Case C: Book Confidential Mediation"
    },
    presetSummaries: {
      normal: "Event vendor quotation lacked secondary approval sign-off; requesting process review",
      coi: "Concern that a senior officer did not declare a personal tie with a tender bidder",
      med: "Requesting neutral mediation to resolve cross-team duty allocation misunderstandings"
    },
    panelIntakeTitle: "1. Try Submitting a Demo Case (Runs Locally — Nothing Uploaded)",
    lblTrack: "Which channel would you like to use?",
    lblCoi: "[Conflict Check] Does this involve Admin, Management, or Executive Officers?",
    lblCategory: "Category / Type of Support Needed",
    lblSummary: "Brief Summary (Sample text — feel free to edit)",
    defaultRemark: "Concern that a senior officer did not declare a personal tie with a tender bidder",
    btnRun: "Simulate Submission & See Auto-Routing →",
    panelRbacTitle: "2. Who Can See This Record? (Live Access Isolation)",
    roleHint: "👆 Switch roles below to see how leadership cases stay invisible to Admin:",
    tabs: {
      REPORTER: "Submitter (Staff/Member)",
      SECRETARIAT: "Admin / Secretariat",
      SUPERVISORY: "Independent Oversight",
      LEGAL: "Hon. Legal Advisor"
    },
    thResource: "Isolated Google Drive Folder",
    thAccess: "Can Selected Role Open This Folder?",
    resSec: "📂 General Cases Folder (Secretariat)",
    resSup: "🔒 Independent Oversight Vault (Supervisory)",
    resMed: "🤝 Confidential Mediation Folder (Mediation)",
    panelAuditTitle: "3. Tamper-Evident Logbook (What If Someone Quietly Edits a Record?)",
    auditExplain: "Like a digital bank receipt, each row is sealed with a SHA-256 fingerprint. Click the red button below to simulate an unauthorized edit on Row 2 and watch the system catch it instantly.",
    btnVerify: "🔍 Verify All Digital Seals",
    btnTamper: "🧪 Simulate Unauthorized Edit on Row 2",
    btnRestore: "♻️ Restore Original Row 2",
    auditHeaders: {
      caseId: "Case ID",
      track: "Channel & Decision",
      vault: "Target Folder",
      status: "Handling & Alert Status",
      prevHash: "Previous Seal",
      rowHash: "Row Seal (SHA-256)"
    },
    tracks: {
      WB: "Anonymous Speak-Up / Report (Email collection OFF)",
      MED: "Book Neutral Mediation (Confidential under Cap. 620)"
    },
    coiOptions: {
      NO: "No — Routine matter (Handle via Admin / Secretariat)",
      YES: "Yes — Involves Management / ExCo (Bypass Admin → Independent Oversight)",
      AMBIGUOUS: "⚠️ Missing / Unclear Option (Safety Lock: Auto-route to Oversight)"
    },
    categories: {
      CAT1: "Suspected Conflict of Interest / Misuse of Authority",
      CAT2: "Procurement, Tender, or Grant Approval Concern",
      CAT3: "Team / Colleague Collaboration Friction (Mediation)"
    },
    perms: {
      reporterZero: "🔒 No Backend Access (Form intake only)",
      secOk: "✅ Can View & Follow Up (Routine handling)",
      secBlocked: "🚫 Completely Hidden (Access blocked to prevent COI)",
      supAudit: "👁️ Oversight Read-Only (SLA & Seal verification)",
      supFull: "✅ Dedicated Access (Independent Oversight Vault)",
      legalZero: "🔒 No Access (Not needed for routine cases)",
      legalFull: "✅ Authorized Review (Independent counsel on COI cases)"
    },
    trackLabels: {
      SYSTEM_INIT: "System Baseline",
      WB_STD: "Speak-Up · Routine Route",
      WB_COI: "Speak-Up · Auto Leadership Bypass",
      WB_FAIL_CLOSED: "Speak-Up · Fail-Closed Safety Lock",
      MED_STD: "Mediation · Cap. 620 Confidential",
      MED_COI: "Mediation · Leadership Escalation",
      MED_FAIL_CLOSED: "Mediation · Fail-Closed Safety Lock"
    },
    vaultLabels: {
      ALL: "All 3 Isolated Folders",
      SEC: "General Cases Folder",
      SUP: "Independent Oversight Vault",
      MED: "Confidential Mediation Folder"
    },
    statusLabels: {
      INIT_READY: "System Ready",
      NOTIFIED: "Pending · Admin Notified",
      COI_NOTIFIED: "Isolated · Oversight Notified",
      MED_NOTIFIED: "Intake Scheduled · Mediator Notified",
      TAMPERED_STATUS: "No Action Needed (Unauthorized Edit!)"
    },
    chainStatus: {
      intact: (n) => `✅ All ${n} digital seals verified — zero tampering detected`,
      tampered: (row) => `🚨 Alert! Row ${row} was altered and no longer matches its digital seal`,
      brokenPrev: (row) => `🚨 Alert! Chain broken at Row ${row}`
    },
    notifications: {
      reporterTitle: (caseId, isAnon) => isAnon
        ? `✅ Your Anonymous Report Is Recorded (${caseId})`
        : `✅ Your Confidential Mediation Request Is Recorded (${caseId})`,
      reporterDesc: (isCoi) => isCoi
        ? "Because management is implicated (or safety-lock triggered), the system bypassed daily administration and routed your case directly to Independent Oversight and Legal Counsel."
        : "Your submission has been sealed against tampering and routed to the designated handler. Plaintext details are never written to execution logs.",
      secBlockedTitle: "🔕 Zero Alerts Sent to Admin / Secretariat (Bypass Active!)",
      secBlockedDesc: "Because this case involves management or administration, Apps Script locked it inside the Independent Oversight Vault. Admin receives no email and cannot see the file.",
      secNormalTitle: (caseId, isMed) => isMed
        ? `🤝 New Confidential Mediation Request (${caseId})`
        : `📋 New Routine Report Received (${caseId})`,
      secNormalDesc: (cat, summary) => `Category: ${cat} | Summary: ${summary} (Reminder: Acknowledge within 5 working days before SLA watch flags it.)`,
      supCoiTitle: (caseId, isFailClosed) => isFailClosed
        ? `🚨 [Fail-Closed Safety Escalation] Unclear COI Field Locked for Review (${caseId})`
        : `🚨 [Leadership Bypass Alert] Independent Oversight Review Required (${caseId})`,
      supCoiDesc: (cat, summary) => `Category: ${cat} | Summary: ${summary} — Admin access blocked automatically; Honorary Legal Advisor copied.`,
      supAuditTitle: (caseId) => `👁️ Oversight Monitoring View (Latest: ${caseId})`,
      supAuditDesc: "Routine case handled by Admin or Mediator. Oversight receives a daily 09:00 health report checking 5-day SLA delays and folder privacy.",
      legalStandbyTitle: "⚖️ Legal Advisor Standby (No Leadership Escalation)",
      legalStandbyDesc: "Under least-privilege design, the Honorary Legal Advisor is notified and granted access only when leadership conflict isolation is triggered."
    },
    metaPrefix: {
      vault: "Stored In",
      hash: "Digital Seal",
      recipient: "Notified"
    },
    techSummary: "🔧 For IT, School Board & Governance Auditors: Technical Controls & Regulatory Scope (Click to expand)",
    techItems: [
      "Deterministic Non-AI Architecture (Scope-Out): The backend engine (gas/Code.gs v2.2) uses rule-based routing only with zero AI/LLM inference, placing EU AI Act and ISO/IEC 42001 out of scope.",
      "Fail-Closed COI Isolation (ISO 37002-aligned): Only explicit 'No' / '否' responses route to routine handling; 'Yes', blank, or altered options automatically fail closed into the Supervisory Vault.",
      "Privacy & Mediation Control Mapping: Zero plaintext narratives in execution logs (HK PDPO Cap. 486 DPP4-aligned); Cap. 620 confidentiality gate keeps mediation records separate from HR/membership files.",
      "Reliability & Least Privilege: LockService tryLock fail-fast locking, 64-bit deterministic deduplication, daily notification retry & stale recovery, row-shift relocation, and drive.readonly OAuth scope."
    ],
    techDisclaimer: "Non-Certification Notice: Open-source software controls alone do not constitute ISO certification or statutory compliance. Deploying organizations remain responsible for PICS notices, folder ACLs, and independent human review.",
    footerCredit: "OrgDemo-SpeakUp-Mediation · Open-Source Governance Reference Prototype · Runs Locally in Your Browser",
    footerLinks: {
      repo: "GitHub Repository",
      compliance: "Regulatory Scope & Non-AI Notice",
      security: "Security Policy & Disclaimers",
      pow: "Proof of Work"
    }
  }
};
