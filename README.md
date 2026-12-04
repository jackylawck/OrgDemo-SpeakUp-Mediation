# OrgDemo-SpeakUp-Mediation

**Zero-License Organizational & School Confidential Speak-Up, Fail-Closed COI Isolation, and Neutral Mediation Reference Implementation on Google Workspace (`v2.2.0`)**  
**學校、工會、專業學會及非牟利機構「保密舉報與中立調解」雙軌治理參考實作原型（Google Workspace 零授權版 `v2.2.0`）**

[![Engine](https://img.shields.io/badge/GAS%20Engine-v2.2.0%20Reference-1a73e8.svg)](./gas/Code.gs)
[![AI Components](https://img.shields.io/badge/AI%20Components-None%20(100%25%20Deterministic)-0f9d58.svg)](./docs/COMPLIANCE_AND_REGULATORY_SCOPE.md)
[![Controls](https://img.shields.io/badge/Controls-ISO%2037002%20%7C%20PDPO%20%7C%20Cap.%20620%20Mapped-teal.svg)](./docs/COMPLIANCE_AND_REGULATORY_SCOPE.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Live Sandbox](https://img.shields.io/badge/Live%20Sandbox-GitHub%20Pages-102a43.svg)](https://jackylawck.github.io/OrgDemo-SpeakUp-Mediation/)

> **Language / 語言切換：** [English Documentation](#english-documentation) | [繁體中文說明](#繁體中文說明)  
> **Live Client-Side Sandbox / 互動展示沙盒：** [English Demo](https://jackylawck.github.io/OrgDemo-SpeakUp-Mediation/?lang=en) | [繁體中文示範](https://jackylawck.github.io/OrgDemo-SpeakUp-Mediation/?lang=zh-HK)  
> **Governance Docs / 管治文件：** [COMPLIANCE_AND_REGULATORY_SCOPE.md](./docs/COMPLIANCE_AND_REGULATORY_SCOPE.md) | [SECURITY.md](./SECURITY.md) | [Proof of Work](./docs/PROOF_OF_WORK.md) | [Execution Evidence](./evidence/sanitized-execution-log.md)

---

## English Documentation

### 1. Overview & Reference Architecture Scope

Schools, trade unions, professional associations, chambers of commerce, and NGOs frequently face three structural governance challenges:
1. **Leadership / Administration Conflict of Interest (COI):** When a disclosure implicates sitting executive officers, management, or secretariat staff, routing reports through routine administrative channels chills reporting and compromises impartiality.
2. **Lack of Early Neutral Dispute Resolution:** Without a confidential, "without prejudice" mediation channel separated from HR or membership records, day-to-day collaboration friction escalates unnecessarily into formal complaints.
3. **Committee Turnover & Record Integrity:** Periodic board elections or staff handovers require tamper-evident audit trails and clear separation between executive operations and independent oversight.

`OrgDemo-SpeakUp-Mediation` is an open-source **reference implementation and control-mapped prototype** built natively on **Google Workspace** (Google Forms, Google Apps Script, Google Sheets, Google Drive, and Gmail) with **zero additional SaaS licensing costs** and **zero AI/ML components**.

* **Portfolio Positioning (`OrgDemo-*`):** Designed for educational institutions, unions, societies, and NGOs operating under free or nonprofit Google Workspace tiers, serving as the Google Workspace counterpart to the Microsoft 365 `EnterpriseDemo-SpeakUp-Mediation` architecture.
* **Non-Certification Notice:** Software controls alone do not constitute ISO certification or statutory legal compliance. This repository maps technical controls to selected principles of ISO 37002, ISO/IEC 27001/27701, HK PDPO (Cap. 486), and the HK Mediation Ordinance (Cap. 620). Adopting organizations remain solely responsible for governance policies, Personal Information Collection Statements (PICS), Drive ACL reviews, and human-led investigations.

---

### 2. Dual-Track Routing & Notification Provability Architecture

#### A. Dual-Track Intake & Fail-Closed Vault Isolation

```mermaid
flowchart TD
    Portal["🏛️ Unified Speak-Up & Mediation Portal"]

    Portal --> Form1["📝 Track A: Demo-Form-01<br/>Anonymous Whistleblowing<br/>(Collect Email = OFF)"]
    Portal --> Form2["🤝 Track B: Demo-Form-02<br/>Confidential Mediation Booking<br/>(Cap. 620 Gate + Auth)"]

    Form1 --> Engine["⚙️ Google Apps Script Engine v2.2<br/>(tryLock + 64-bit Idempotency + Zero-Plaintext Logs)"]
    Form2 --> Engine

    Engine --> Gate{"Fail-Closed COI Gate:<br/>Explicit 'No' / '否' Only?"}

    Gate -- "Explicit 'No' (Track A)" --> Sheet1[("📂 Secretariat_Cases<br/>Prefix: WB-SEC- + SHA-256")]
    Gate -- "Explicit 'No' (Track B)" --> Sheet3[("📂 Mediation_Cases<br/>Prefix: MED- + SHA-256<br/>(Excluded from HR/Membership Files)")]
    Gate -- "Yes / Missing / Unrecognized<br/>(Fail-Closed Isolation)" --> Sheet2[("🔒 Supervisory_Board_Only_Cases<br/>Prefix: WB-SUP- / MED-SUP-<br/>(Private Vault — Admin/Secretariat Blocked)")]

    Sheet1 --> MailSec["📧 Alert: Secretariat / Admin Lead"]
    Sheet3 --> MailMed["📧 Alert: Accredited Mediator / Secretariat"]
    Sheet2 --> MailSup["🚨 COI Isolation Alert:<br/>Supervisory Chair + Hon. Legal Advisor"]

```

#### B. At-Least-Once Notification State Machine (`gas/Code.gs` v2.2)

To prevent silent notification drops from `MailApp` daily quotas, transient API faults, or concurrent row shifts, every case row is persisted *before* email dispatch and reconciled via self-healing relocation and a daily health-check trigger (detailed in [`flows/governance-pipeline.md`](https://www.google.com/search?q=./flows/governance-pipeline.md)):

```mermaid
stateDiagram-v2
    [*] --> EMAIL_PENDING: Row persisted with 64-bit CaseID & SHA-256
    EMAIL_PENDING --> NOTIFIED: MailApp succeeded + Col-A verified status update
    EMAIL_PENDING --> EMAIL_RETRY_NEEDED: Quota low / Send error
    EMAIL_PENDING --> NOTIFIED_ON_STALE_RECOVERY: Daily Health Check recovers stalled row (>15 mins)
    EMAIL_RETRY_NEEDED --> NOTIFIED_ON_RETRY: Daily Health Check context-rich retry succeeds
    NOTIFIED --> [*]
    NOTIFIED_ON_RETRY --> [*]
    NOTIFIED_ON_STALE_RECOVERY --> [*]

```

---

### 3. Implemented Engineering & Governance Controls (`gas/Code.gs` v2.2)

* **Fail-Fast Concurrency Lock (`LockService.tryLock`):** Aborts write mutation on lock timeout and raises an explicit emergency alert (`LOCK_CONTENTION_TIMEOUT`) instead of silently swallowing exceptions.
* **Durable 64-Bit Idempotency:** Computes a deterministic 16-hex (`64-bit`) `CaseID` from the full Google Form `responseId`, backed by a 6-hour `CacheService` lookup (GAS platform maximum) and Column-A `TextFinder` deduplication.
* **Fail-Closed COI Evaluation (ISO 37002-Aligned):** Uses tightened explicit regex whitelisting (`evaluateCoiFailClosed_`); only unambiguous `"No"` / `"否"` responses route to routine queues, while `"Yes"`, blank, or altered options automatically fail closed into `Supervisory_Board_Only_Cases`.
* **Self-Healing Row Status Reconciliation (`updateRowStatusWithRelocate_`):** Verifies Column A matches `CaseID` before updating Column H; auto-relocates via `TextFinder` if concurrent inserts shifted row indices, or escalates `STATUS_WRITE_LOST`.
* **Isolated Daily Health Check & Meta-Monitoring (`runGovernanceHealthCheck`):** Wraps each vault scan in independent `try/catch` blocks, retries failed or stalled (`>15 min`) notifications with reconstructed case metadata (without leaking raw narratives), flags cases pending `> 5` days (SLA watch), checks file-level Drive privacy (`PRIVATE`), and persists health-report delivery failures (`LAST_HEALTH_REPORT_FAILED_AT`).
* **PDPO DPP4 Log Redaction & Least-Privilege OAuth:** Processes form answers strictly in memory with zero plaintext cloud logging; [`gas/appsscript.json`](https://www.google.com/search?q=./gas/appsscript.json) scopes Drive access to `drive.readonly`.
* **Built-In 5-Suite Unit Test Harness (`testGovernanceLogicUnit`):** Zero-mutation dry-run suite verifying COI edge cases (including `"是否"` regression), 64-bit `CaseID` stability, input normalization, dual-track payload routing, and dynamic retry templates.
* **Strict Zero-Inline CSP Interactive Sandbox (`index.html`):** Client-side simulator running entirely in the browser (`connect-src 'none'`, zero `'unsafe-inline'`, pure `textContent` rendering) with real Web Crypto API `SHA-256` hash-chain verification and tamper simulation.

---

### 4. Repository Structure

```text
OrgDemo-SpeakUp-Mediation/
├── index.html                                    # Bilingual Interactive Sandbox (Strict CSP + SEO/PWA)
├── icon.svg                                      # Vector app icon
├── manifest.webmanifest                          # PWA manifest
├── robots.txt                                    # Search crawler directives
├── sitemap.xml                                   # Bilingual hreflang sitemap
├── assets/
│   ├── css/style.css                             # External stylesheet (zero inline CSS)
│   └── js/
│       ├── i18n.js                               # Full zh-HK / en localization dictionary
│       └── app.js                                # Role-isolation & Web Crypto SHA-256 simulator
├── gas/
│   ├── Code.gs                                   # Deterministic GAS Governance Engine (v2.2)
│   └── appsscript.json                           # V8 manifest with least-privilege OAuth scopes
├── flows/
│   ├── governance-pipeline.md                    # Routing pipeline & notification state machine spec
│   └── triggers.spec.json                        # Declarative trigger & concurrency specification
├── schemas/
│   ├── script-properties.example.json            # Sanitized 8-key Script Properties template
│   └── sheets-schema.json                        # 3-vault column contract & isolation rules
├── docs/
│   ├── COMPLIANCE_AND_REGULATORY_SCOPE.md        # Bilingual regulatory applicability & Non-AI scope-out
│   └── PROOF_OF_WORK.md                          # Sanitized E2E & unit test verification report
├── evidence/
│   └── sanitized-execution-log.md                # Sanitized Apps Script V8 execution transcripts
├── SECURITY.md                                   # Security controls, scope caveats & operational triage
├── README.md                                     # Bilingual documentation (English + 繁體中文)
└── LICENSE                                       # MIT License

```

---

### 5. Quick-Start Deployment Guide (Google Workspace)

1. **Create Isolated Drive Vaults:** Create three restricted folders (`01_Secretariat_Vault`, `02_Supervisory_Board_Vault`, `03_Mediation_Vault`). Restrict `02_Supervisory_Board_Vault` exclusively to independent oversight officers and legal counsel, and disable viewer downloading/copying on sensitive sheets.
2. **Provision Target Spreadsheets:** Create `Secretariat_Cases`, `Supervisory_Board_Only_Cases`, and `Mediation_Cases` using the exact 9-column headers specified in [`schemas/sheets-schema.json`](https://www.google.com/search?q=./schemas/sheets-schema.json).
3. **Create Dual-Track Google Forms:**
* `Demo-Form-01` (Whistleblowing): Set *Collect email addresses* to **Do not collect**; add the 6 required titles (`Category`, `COI_Gate_Implicates_ExCo_Or_Secretariat`, `Urgency`, `Incident_Details`, `Evidence_Note`, `Optional_Contact`).
* `Demo-Form-02` (Mediation): Set *Collect email addresses* to **Responder input**; add the 5 required titles (`Cap620_Confidentiality_Ack`, `COI_Gate_Implicates_ExCo_Or_Secretariat`, `Dispute_Category`, `Dispute_Summary`, `Preferred_Time_Slot`).


4. **Deploy Apps Script & Properties:** Copy [`gas/Code.gs`](https://www.google.com/search?q=./gas/Code.gs) and [`gas/appsscript.json`](https://www.google.com/search?q=./gas/appsscript.json) into a standalone project at `script.google.com`, verify timezone is `Asia/Hong_Kong`, and configure all 8 keys under **Project Settings > Script Properties** following [`schemas/script-properties.example.json`](https://www.google.com/search?q=./schemas/script-properties.example.json).
5. **Run Verification & Bind Triggers:** Run `testGovernanceLogicUnit` to confirm all 5 unit-test suites pass, then run `installGovernanceTriggers` once to validate form schemas and install the precision form-submit + daily `09:00` health-check triggers.

---

### 6. Regulatory Scope & Roadmap

* **Regulatory & Non-AI Assessment:** Because this engine contains **zero AI/ML components**, the EU AI Act, ISO/IEC 42001, and CAC generative AI rules are explicitly **out of scope**. Full territorial boundaries (GDPR, PIPL, HK PDPO Cap. 486, HK Mediation Ordinance Cap. 620) and responsibility allocation are documented in [`docs/COMPLIANCE_AND_REGULATORY_SCOPE.md`](https://www.google.com/search?q=./docs/COMPLIANCE_AND_REGULATORY_SCOPE.md).
* **Known Operational Caveats:** See [`SECURITY.md`](https://www.google.com/search?q=./SECURITY.md) for file-level `getSharingAccess()` boundaries, lock-free health-check assumptions, and `STATUS_WRITE_LOST` alert triage.
* **Future Evolution (`v2.3` / `v3.0` Roadmap):**
* `v2.3` (Maintainability): Dedicated `try/catch` around status write-back inside `finalizeNotification_`, unified non-escalated status formatting, and expanded retry-template unit tests for `WB_SEC` and `MED`.
* `v3.0` (Scale-Driven Evolution for High-Volume Institutions): Dedicated transactional Outbox sheet (`{caseId, recipient, status, attempts, lastError}`) and full case lifecycle state machine (`RECEIVED → ROUTED → NOTIFIED → ACKNOWLEDGED → CLOSED`).



---

### 7. License & Disclaimer

Released under the [MIT License](https://www.google.com/search?q=./LICENSE). This repository is a generic organizational governance reference demo (**OrgDemo**) containing synthetic placeholders only. It is **not affiliated with any government agency or statutory authority**, and does not constitute formal legal advice or third-party certification.

---

---

## 繁體中文說明

### 1. 專案簡介與參考架構定位

學校、工會、專業學會、商會及非牟利機構（NGO）在推行內部誠信與申訴管治時，普遍面對三大結構性痛點：

1. **管理層／行政部利益衝突（COI）：** 當舉報對象涉及現任理事、管理層或秘書處人員時，若個案仍經由日常行政部收發，容易引發寒蟬效應並損害公正性。
2. **缺乏不留人事案底的早期疏導管道：** 並非所有同事或委員會磨擦都需要升級為正式投訴；缺乏與人事／會籍檔案實體隔離的保密調解機制，往往令細微矛盾激化。
3. **換屆交接與紀錄遭事後修改風險：** 校董會、理監事會定期換屆或人員流動時，亟需具備防竄改偵測功能的審計紀錄與清晰的職責分離（Separation of Duties）。

`OrgDemo-SpeakUp-Mediation` 是一套基於 **Google Workspace**（Google Forms、Google Apps Script、Google Sheets、Google Drive 及 Gmail）構建的開源「治理即代碼」參考實作與控制項對齊原型，具備**零額外軟件授權費**與零人工智能（100% 確定性規則）特性。

* **系列定位（`OrgDemo-*`）：** 專為使用免費版或教育／非牟利版 Google Workspace 的學校、工會、社團及機構而設，為 Microsoft 365 企業版姊妹架構 `EnterpriseDemo-SpeakUp-Mediation` 之 Google 對應方案。
* **非認證聲明：** 單純的開源程式碼控制項不等同於取得 ISO 官方認證或法定合規保證。本專案將技術功能映射至 ISO 37002、ISO/IEC 27001/27701、香港《個人資料（私隱）條例》（第 486 章）及《調解條例》（第 620 章）之指定控制原則；實際採用機構仍須自行承擔私隱聲明（PICS）、資料夾權限覆核及人工獨立調查責任。

---

### 2. 雙軌分流與「至少一次送達」通知狀態機架構

#### A. 雙軌表單分流與獨立監察機密庫隔離

```mermaid
flowchart TD
    Portal["🏛️ 統一保密舉報與中立調解門戶"]

    Portal --> Form1["📝 通道 A：Demo-Form-01<br/>匿名誠信舉報表單<br/>（關閉收集電郵＝保護身份）"]
    Portal --> Form2["🤝 通道 B：Demo-Form-02<br/>保密中立調解預約<br/>（第 620 章保密閘門＋實名）"]

    Form1 --> Engine["⚙️ Google Apps Script 治理引擎 v2.2<br/>（tryLock 併發鎖 + 64-bit 去重 + 零明文執行日誌）"]
    Form2 --> Engine

    Engine --> Gate{"安全失效 COI 閘門：<br/>僅明確「否 / No」才歸常規？"}

    Gate -- "明確「否」（通道 A）" --> Sheet1[("📂 Secretariat_Cases<br/>案號：WB-SEC- + SHA-256")]
    Gate -- "明確「否」（通道 B）" --> Sheet3[("📂 Mediation_Cases<br/>案號：MED- + SHA-256<br/>（與人事／會籍檔案分離）")]
    Gate -- "「是」／缺漏／無法辨識<br/>（Fail-Closed 自動隔離）" --> Sheet2[("🔒 Supervisory_Board_Only_Cases<br/>案號：WB-SUP- / MED-SUP-<br/>（受限機密庫 — 行政組／秘書處無權限）")]

    Sheet1 --> MailSec["📧 通知：秘書處／行政組負責人"]
    Sheet3 --> MailMed["📧 通知：認可調解員／秘書處"]
    Sheet2 --> MailSup["🚨 高層避嫌告警：<br/>監事會／獨立監察組主席 + 義務法律顧問"]

```

#### B. 通知可證明性閉環狀態機（`gas/Code.gs` v2.2）

為防範因 `MailApp` 每日配額不足、瞬時 API 錯誤或併發寫入行偏移造成「靜默丟信」，引擎嚴格執行**先落庫持久化、後發信核銷、失敗自動重定位與每日停滯恢復**（詳見 [`flows/governance-pipeline.md`](https://www.google.com/search?q=./flows/governance-pipeline.md)）：

```mermaid
stateDiagram-v2
    [*] --> EMAIL_PENDING: 寫入試算表（含 64-bit 案號與 SHA-256 電子封條）
    EMAIL_PENDING --> NOTIFIED: MailApp 發信成功 + A 欄校驗後更新狀態
    EMAIL_PENDING --> EMAIL_RETRY_NEEDED: 配額不足或發信失敗
    EMAIL_PENDING --> NOTIFIED_ON_STALE_RECOVERY: 每日健康檢查恢復超時停滯個案（>15 分鐘）
    EMAIL_RETRY_NEEDED --> NOTIFIED_ON_RETRY: 每日健康檢查重建上下文重試成功
    NOTIFIED --> [*]
    NOTIFIED_ON_RETRY --> [*]
    NOTIFIED_ON_STALE_RECOVERY --> [*]

```

---

### 3. 核心工程與管治控制機制（`gas/Code.gs` v2.2）

* **快速失敗併發鎖（`LockService.tryLock`）：** 取鎖逾時立即中止試算表寫入並向獨立監察主席發出緊急系統告警（`LOCK_CONTENTION_TIMEOUT`），絕不靜默吞錯。
* **64 位元持久化冪等去重：** 以完整表單 `responseId` 計算 16 位十六進制（64-bit）確定性案號，配合 6 小時 `CacheService`（GAS 平台上限）與限定 A 欄之伺服器端 `TextFinder` 精準防重複建案。
* **安全失效利益衝突閘門（Fail-Closed COI — 對齊 ISO 37002 原則）：** 採用收緊正則白名單（`evaluateCoiFailClosed_`），僅明確為「否 / No」才派發至日常行政／秘書處；任何「是」、欄位缺漏或遭改動之模糊字眼（如「是否」）一律強制隔離至 `Supervisory_Board_Only_Cases`。
* **自癒式行偏移狀態回寫（`updateRowStatusWithRelocate_`）：** 更新 H 欄狀態前先核對 A 欄案號；若發生行偏移則自動以 `TextFinder` 重定位真實行號重試，仍無法寫回即觸發 `STATUS_WRITE_LOST` 告警。
* **故障隔離每日健康檢查與元監控（`runGovernanceHealthCheck`）：** 三個隔離庫各自獨立 `try/catch` 互不阻斷；自動補發失敗或停滯超過 15 分鐘之通知（重建完整類別、緊急度與雜湊摘要，不洩漏原始案情明文）、監察超過 5 天未受理之 SLA 個案、稽核檔案級 Drive 分享設定（`PRIVATE`），並持久化健康報告自身發送失敗紀錄（`LAST_HEALTH_REPORT_FAILED_AT`）。
* **私隱日誌脫敏（對齊 PDPO DPP4）與最小授權清單：** 僅於記憶體中解析表單回覆，雲端執行日誌零明文輸出；[`gas/appsscript.json`](https://www.google.com/search?q=./gas/appsscript.json) 將 Google Drive OAuth 權限收斂為唯讀（`drive.readonly`）。
* **內建 5 大單元測試套件（`testGovernanceLogicUnit`）：** 零副作用純乾跑測試，覆蓋 COI 邊界（含「是否」回歸測試）、64-bit 案號穩定性、輸入格式化、雙軌路由 Payload 及重試郵件模板。
* **零內聯 Strict CSP 互動沙盒（`index.html`）：** 面向非 IT 教職員與機構同事優化，提供「30 秒看懂」卡片、一鍵情境模擬、4 角色權限切換與真實瀏覽器端 Web Crypto API `SHA-256` 封條驗證／偷改模擬（`connect-src 'none'`、零 `'unsafe-inline'`、純 `textContent` 渲染）。

---

### 4. 儲存庫目錄結構

```text
OrgDemo-SpeakUp-Mediation/
├── index.html                                    # 雙語互動示範沙盒（Strict CSP + SEO/PWA）
├── icon.svg                                      # 向量應用程式圖示
├── manifest.webmanifest                          # PWA 清單檔
├── robots.txt                                    # 搜尋引擎索引設定
├── sitemap.xml                                   # 中英文雙語網站地圖
├── assets/
│   ├── css/style.css                             # 外部樣式表（零內聯樣式）
│   └── js/
│       ├── i18n.js                               # 完整繁體中文（香港）／英文語系字典
│       └── app.js                                # 權限隔離與 Web Crypto SHA-256 模擬引擎
├── gas/
│   ├── Code.gs                                   # 確定性 Google Apps Script 治理引擎 (v2.2)
│   └── appsscript.json                           # V8 清單檔與最小權限 OAuth 範圍
├── flows/
│   ├── governance-pipeline.md                    # 分流管道與通知狀態機設計規格
│   └── triggers.spec.json                        # 宣告式觸發器與併發控制規格
├── schemas/
│   ├── script-properties.example.json            # 脫敏 8 組指令碼屬性範本
│   └── sheets-schema.json                        # 3 個隔離試算表欄位契約與權限規格
├── docs/
│   ├── COMPLIANCE_AND_REGULATORY_SCOPE.md        # 雙語法規適用性、非 AI 豁免與責任切割說明
│   └── PROOF_OF_WORK.md                          # 脫敏端對端與單元測試實測驗證報告
├── evidence/
│   └── sanitized-execution-log.md                # 脫敏 Apps Script V8 執行日誌實錄
├── SECURITY.md                                   # 資安控制項、技術邊界與告警排查指引
├── README.md                                     # 中英雙語統一說明文件
└── LICENSE                                       # MIT 授權條款

```

---

### 5. 快速部署步驟（Google Workspace）

1. **建立三個受限雲端資料夾：** 於 Google Drive 建立 `01_Secretariat_Vault`、`02_Supervisory_Board_Vault` 及 `03_Mediation_Vault`。將 `02_Supervisory_Board_Vault` 嚴格限制僅供獨立監察組／監事會主席及義務法律顧問存取，並在敏感試算表停用檢視者下載與複製功能。
2. **建立目標 Google Sheets：** 依 [`schemas/sheets-schema.json`](https://www.google.com/search?q=./schemas/sheets-schema.json) 的 9 欄標題格式，於對應資料夾建立 `Secretariat_Cases`、`Supervisory_Board_Only_Cases` 及 `Mediation_Cases`。
3. **建立雙軌 Google Forms：**
* `Demo-Form-01`（保密舉報）：將「收集電子郵件地址」設為 **不收集**，建立 6 條必要標題題目（`Category`、`COI_Gate_Implicates_ExCo_Or_Secretariat`、`Urgency`、`Incident_Details`、`Evidence_Note`、`Optional_Contact`）。
* `Demo-Form-02`（中立調解）：將「收集電子郵件地址」設為 **填寫者輸入**，建立 5 條必要標題題目（`Cap620_Confidentiality_Ack`、`COI_Gate_Implicates_ExCo_Or_Secretariat`、`Dispute_Category`、`Dispute_Summary`、`Preferred_Time_Slot`）。


4. **部署 Apps Script 與設定屬性：** 於 `script.google.com` 建立專案，貼入 [`gas/Code.gs`](https://www.google.com/search?q=./gas/Code.gs) 與 [`gas/appsscript.json`](https://www.google.com/search?q=./gas/appsscript.json)，確認專案時區為 `Asia/Hong_Kong`，再依 [`schemas/script-properties.example.json`](https://www.google.com/search?q=./schemas/script-properties.example.json) 於 **專案設定 > 指令碼屬性** 填入全部 8 組鍵值。
5. **執行驗證並綁定觸發器：** 先執行 `testGovernanceLogicUnit` 確認 5 大單元測試組全數通過，再執行一次 `installGovernanceTriggers` 自動核對表單欄位標題並安裝雙表單與每日 `09:00` 健康檢查觸發器。

---

### 6. 法規邊界與演進路線圖

* **法規適用與非 AI 豁免評估：** 鑑於本引擎**完全不含人工智能或機器學習組件**，歐盟《人工智能法案》（EU AI Act）、ISO/IEC 42001 及國家網信辦生成式 AI 規定均屬**明確不適用範圍**。完整跨境私隱條件（GDPR、PIPL）及香港法例控制項映射（PDPO 第 486 章、《調解條例》第 620 章）見 [`docs/COMPLIANCE_AND_REGULATORY_SCOPE.md`](https://www.google.com/search?q=./docs/COMPLIANCE_AND_REGULATORY_SCOPE.md)。
* **已知技術邊界與運維假設：** 關於 `getSharingAccess()` 的檔案級稽核限制、健康檢查無鎖並發保護及 `STATUS_WRITE_LOST` 告警排查方式，請參閱 [`SECURITY.md`](https://www.google.com/search?q=./SECURITY.md)。
* **後續演進路線圖（`v2.3` / `v3.0`）：**
* `v2.3`（可維護性打磨）：為 `finalizeNotification_` 狀態寫回加上獨立 `try/catch` 區分錯誤碼、統一非升級調解初始狀態格式，並擴充 `WB_SEC` 與 `MED` 重試郵件單元測試。
* `v3.0`（高用量機構規模演進）：引入獨立事務性發件箱工作表（Transactional Outbox）與完整案件生命週期狀態機（`RECEIVED → ROUTED → NOTIFIED → ACKNOWLEDGED → CLOSED`）。



---

### 7. 授權條款與免責聲明

本專案依 [MIT License](https://www.google.com/search?q=./LICENSE) 開源發佈。本儲存庫為通用社團、學校及機構管治架構示範（**OrgDemo**），所有設定與日誌均已脫敏為假設佔位符，**與任何政府部門或法定機構無關**，亦不構成正式法律意見或第三方合規認證。

