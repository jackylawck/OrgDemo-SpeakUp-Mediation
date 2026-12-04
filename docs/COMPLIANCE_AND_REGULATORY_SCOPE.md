# Regulatory Applicability, AI Governance Scope-Out & Control Mapping
# 法規適用性邊界、非 AI 豁免評估與技術控制項映射說明

* **System / 系統名稱：** `OrgDemo-SpeakUp-Mediation` (`v2.2` Reference Implementation / 參考實作)
* **Architect / 系統架構師：** 羅子淇 (Jacky Law)
* **Purpose / 文件目的：** Define exact technical control mappings, territorial applicability boundaries, deterministic Non-AI regulatory scope-outs, and deployer responsibilities without over-claiming certification or statutory compliance. / 精確界定本專案的技術控制項映射、地域適用條件、確定性非 AI 豁免邊界及部署機構責任切割，杜絕過度定性（Over-claiming）與無謂合規堆砌。

---

## 1. Executive Governance Position / 核心管治立場

In regulatory and information security auditing, **over-claiming compliance is a governance risk**. ISO management system standards certify organizational processes and operational governance—not standalone open-source repositories. Similarly, applying AI-specific governance frameworks to a purely deterministic script constitutes unnecessary compliance theater.

在資訊安全與合規稽核實務中，**過度宣稱「合規」或「通過認證」本身即屬管治風險**。ISO 管理體系標準認證的對象是**機構的組織管理體系與營運流程**，而非單純的開源程式碼；對一套完全不含人工智能算法的確定性指令碼硬套 AI 監管框架，亦屬無意義的「合規表演（Compliance Theater）」。

This reference architecture categorizes global frameworks into three precise tiers / 本文件將中外各項法規與國際標準劃分為三個精確層級：
1. **Out of Scope / Not Applicable (Deterministic Non-AI Architecture)｜不適用／豁免範圍（確定性非 AI 架構）：** AI-specific laws and standards that do not legally or technically apply. / 在法律定義與技術實作上均不適用的 AI 專項法規與標準。
2. **Conditionally Applicable (Deployment- & Territory-Dependent)｜視條件適用（取決於部署機構地域與成員構成）：** Cross-border privacy regimes triggered only if an adopting organization processes data of covered jurisdictions. / 僅當採用機構處理特定司法管轄區人士資料時才觸發的跨境私隱法規。
3. **Design-Aligned / Control-Mapped (Technical Enablers Only)｜設計對齊／技術控制項映射（僅作技術支援工具）：** Security, privacy, whistleblowing, and mediation standards whose specific technical controls are supported by `gas/Code.gs` and `index.html`. / 透過 `gas/Code.gs` 與 `index.html` 提供對應技術輔助控制的資訊安全、私隱、吹哨及調解規範。

---

## 2. Deterministic Non-AI Scope-Out / 確定性非 AI 豁免邊界

`OrgDemo-SpeakUp-Mediation` contains **zero Artificial Intelligence, Machine Learning, Large Language Models (LLMs), or automated profiling**. All routing decisions in `gas/Code.gs` execute via deterministic regular expressions (`evaluateCoiFailClosed_`) and human-in-the-loop review.

本系統**完全不包含任何人工智能（AI）、機器學習（ML）、大語言模型（LLM）或自動化人物畫像（Profiling）**。`gas/Code.gs` 內的所有分流決策均基於確定性正則表達式與條件邏輯（`evaluateCoiFailClosed_`），並由專人進行實質審核。

| Framework / Regulation<br>法規 / 國際標準 | Status<br>適用性判定 | Technical & Legal Rationale<br>技術與法理依據 |
| :--- | :---: | :--- |
| **EU AI Act**<br>*(Regulation (EU) 2024/1689)*<br>歐盟《人工智能法案》 | **Not Applicable**<br>*(Out of Scope / 不適用)* | Performs no AI inference, risk scoring, or automated decision-making under Art. 3(1) or Annex III (employment/worker management). Routing is strictly rule-based (`If/Else`) with mandatory human adjudication.<br>系統不涉及第 3(1) 條定義之 AI 系統推論，亦不構成附錄 III 之高風險 AI 自動化決策；所有分流均為確定性條件規則並由人工處理。 |
| **ISO/IEC 42001:2023**<br>*(AI Management System)*<br>人工智能管理體系 | **Not Applicable**<br>*(Out of Scope / 不適用)* | No AI system lifecycle, model training, dataset curation, or algorithmic drift monitoring exists within this architecture.<br>本專案不存在 AI 模型訓練、訓練數據集治理、模型推論或演算法漂移（Model Drift）監控生命週期。 |
| **CAC Generative AI & Algorithm Rules**<br>*《生成式人工智能服務管理暫行辦法》／《算法推薦管理規定》* | **Not Applicable**<br>*(Out of Scope / 不適用)* | Contains zero generative AI capabilities, synthesizes no public-facing content, and is not operated as a public internet information service within Mainland China.<br>系統不含任何生成式 AI 能力，不向公眾生成文本或媒體內容，亦非於中國內地境內提供公眾互聯網信息服務。 |

---

## 3. Territorial & Conditional Applicability / 地域與條件適用性矩陣

Hong Kong trade unions, societies, chambers, schools, and NGOs typically operate locally. Cross-border privacy laws apply **only** if an adopting organization's membership or operations cross jurisdictional boundaries:

香港本地工會、社團、商會、學校及非牟利機構通常僅在本地運作。跨境個人資料法規**僅在**採用機構的會員構成或會務運作跨越相關司法管轄區時才適用：

| Regulation<br>法規名稱 | Status<br>適用性判定 | Trigger Condition & Architectural Support<br>觸發條件與架構支援機制 |
| :--- | :---: | :--- |
| **EU / UK GDPR**<br>*(Regulation (EU) 2016/679)*<br>歐盟／英國《通用數據保障條例》 | **Conditionally Applicable**<br>*(視條件適用)* | **Not applicable by default** to local Hong Kong organizations. Applies only if the deployer processes personal data of individuals in the EEA/UK (e.g., overseas alumni or international chapter members). Supported technically via anonymous Track A intake and restricted Drive access.<br>**對純香港本地機構預設不適用**。僅當部署機構處理歐洲經濟區（EEA）或英國境內人士（如海外校友、國際分會會員）的個人資料時才觸發。系統在技術上透過匿名通道 A 及嚴格 Drive 權限隔離提供支援。 |
| **Mainland China PIPL & CAC Cross-Border Rules**<br>中國內地《個人信息保護法》及網信辦數據出境規範 | **Conditionally Applicable**<br>*(視條件適用)* | **Not applicable by default** to domestic Hong Kong operations. Applies only if the deployer processes personal information of Mainland residents or conducts cross-border data transfers subject to CAC security assessment / standard contract rules.<br>**對純香港本地運作預設不適用**。僅當部署機構處理內地境內自然人個人信息，或涉及受網信辦數據出境安全評估／標準合同規管的跨境傳輸時才適用。 |

---

## 4. Control-Mapped Standards & Hong Kong Statutory Alignment / 技術控制項映射與香港法例對齊

For local Hong Kong deployments, this architecture provides **technical control enablers** mapped to selected principles of the following frameworks. *(Control mapping indicates technical design alignment, not formal certification or statutory compliance sign-off.)*

針對香港本地社團與機構部署場景，本架構針對以下法例與國際標準提供**技術層面的控制項支援（Technical Control Enablers）**。*（控制項映射代表設計思路與技術功能對齊，並不代表本專案已取得任何第三方官方認證或構成法定合規保證。）*

| Framework / Ordinance<br>法例 / 標準名稱 | Control Objective<br>核心治理目標 | Concrete Technical Implementation<br>本儲存庫之具體技術落實機制 |
| :--- | :--- | :--- |
| **HK PDPO (Cap. 486)**<br>*DPP1, DPP2, DPP4*<br>香港《個人資料（私隱）條例》 | Purpose transparency, retention discipline, and safeguards against unauthorized access or log leakage.<br>收集目的透明度、資料保留期限紀律，以及防止未經授權查閱或日誌洩漏。 | • **DPP4 Log Redaction（日誌零明文脫敏）：** `gas/Code.gs` parses form responses strictly in volatile memory and never logs plaintext narratives to Google Cloud / Apps Script execution logs. / 僅在揮發性記憶體中解析回覆，嚴禁將舉報或調解明文寫入執行日誌。<br>• **DPP4 Access Audit（權限稽核與最小授權）：** `runGovernanceHealthCheck` audits file-level sharing (`DriveApp.Access.PRIVATE`), and `appsscript.json` restricts Drive OAuth scope to `drive.readonly`. / 每日檢查檔案級分享權限並將 Drive 權限收斂為唯讀。<br>• **DPP1 / DPP2：** Deployer embeds a Personal Information Collection Statement (PICS) on form headers and manages retention schedules operationally. / 由部署機構於表單開篇嵌入《收集個人資料聲明》並執行定期銷毀排程。 |
| **HK Mediation Ordinance (Cap. 620)**<br>香港《調解條例》 | Voluntary participation, neutrality, and "without prejudice" confidentiality.<br>自願參與、調解員中立性及「無損權利」保密原則。 | • **Mandatory Intake Gate（前置法定原則確認閘門）：** `OrgForm-02` requires explicit confirmation (`Cap620_Confidentiality_Ack`) before submission. / 強制勾選保密確認欄位方可提交。<br>• **Institutional Separation（制度與檔案隔離）：** Track B writes exclusively to `Mediation_Cases` (`MED-`), separated from membership or HR personnel files, and escalates leadership-implicated disputes to `Supervisory_Board_Only_Cases` (`MED-SUP-`). / 調解紀錄與會籍／人事檔案完全分開；涉理事或秘書處高層自動升級至監事會機密庫。 |
| **ISO 37002:2021**<br>*Whistleblowing Management Systems*<br>吹哨管理系統指南 | Impartiality, whistleblower identity protection, and anti-retaliation.<br>公正性、保護舉報人身份及防止報復行為。 | • **Anonymous Intake（匿名提交通道）：** `OrgForm-01` disables email collection (`Collect email = OFF`) with optional contact fields. / 關閉收集電郵地址，聯絡方式設為非必填。<br>• **Fail-Closed COI Isolation（安全失效利益衝突隔離）：** `evaluateCoiFailClosed_` routes only unambiguous `"No"`/`"否"` responses to the Secretariat; `"Yes"`, missing, or altered options default to `Supervisory_Board_Only_Cases`. / 僅明確「否」派發至秘書處；任何「是」、缺漏或未知選項一律自動隔離寫入監事會機密庫。 |
| **ISO/IEC 27001:2022 & ISO/IEC 27701:2019**<br>*InfoSec & Privacy Info Management*<br>資訊安全與隱私資訊管理 | Least privilege access control, secret management, and audit integrity.<br>最小權限原則、憑證隔離與審計紀錄完整性。 | • **Secret Isolation（憑證與設定隔離）：** Runtime IDs and officer emails are stored in `PropertiesService` rather than source code. / 試算表 ID 與電郵透過 `PropertiesService` 執行期注入，不硬編碼於源代碼。<br>• **SHA-256 Audit Digests（防篡改指紋）：** Every row generates a `SHA-256` hash (`[caseId, timestamp, category, details/applicant]`) upon intake to detect post-hoc edits across board terms. / 寫入時即時計算雜湊碼，防範換屆期間紀錄遭事後竄改。<br>• **Strict Web CSP（零內聯嚴格資安策略）：** `index.html` enforces `default-src 'none'; script-src 'self'; style-src 'self'` with pure `textContent` rendering. / 強制執行無內聯 CSP 並以純 `textContent` 渲染 DOM。 |

---

## 5. Allocation of Responsibilities & Author Liability Disclaimer / 責任劃分與系統架構師免責聲明

1. **Role of the Author (No Data Controller / Processor Liability)｜作者角色界定（非資料使用者／控制者）：**  
   The system architect (**羅子淇 / Jacky Law**) publishes this codebase solely as a generic educational and architectural reference under the **MIT License**. The author does not host, operate, access, or process any organizational data, acts neither as a Data User/Controller under HK PDPO nor a Data Controller under GDPR, and does not provide formal legal or compliance advisory services.  
   系統架構師（**羅子淇 / Jacky Law**）僅依 **MIT License** 發布本開源參考實作以供技術與管治架構研究。作者不託管、不營運、亦不存取任何機構的實際業務數據，並非香港《個人資料（私隱）條例》下的「資料使用者」或 GDPR 下的「資料控制者」，亦不提供任何法律或合規認證服務。

2. **Residual Responsibilities of the Deploying Organization｜部署機構的剩餘管治與合規責任：**  
   Technical controls cannot replace organizational governance. Any union, association, school, or NGO deploying this architecture remains solely responsible for:  
   純粹的技術控制無法替代機構的日常管理制度。任何工會、商會、學會、學校或非牟利機構在部署本架構時，須自行承擔以下法定與營運責任：
   * Drafting and displaying a legally valid **Personal Information Collection Statement (PICS)** on both Google Forms (PDPO DPP1) / 在兩張 Google Forms 開篇撰寫並展示符合 DPP1 要求的《收集個人資料聲明》；
   * Configuring and periodically reviewing **Google Drive folder permissions** (`02_Supervisory_Board_Vault`) and disabling viewer download/copy/print options on sensitive sheets / 嚴格設定並定期覆核 Drive 資料夾權限，並在敏感試算表停用下載、列印及複製功能；
   * Defining and enforcing **data retention and deletion policies** (PDPO DPP2) and handling Data Access/Correction Requests (DPP6) / 制定並執行資料保留期限與定期銷毀政策（DPP2），以及處理查閱／改正資料要求（DPP6）；
   * Conducting fair, human-led investigations and accredited mediation sessions / 安排獨立人員進行實質調查及由認可調解員主持調解會議。

3. **No Warranty or Certification｜無擔保與非認證聲明：**  
   This software is provided *"AS IS"* without warranty of any kind. Use of this repository does not confer ISO certification or guarantee statutory compliance in any jurisdiction.  
   本軟體按「現狀（AS IS）」提供，不附帶任何明示或暗示之擔保。使用本儲存庫代碼並不代表獲得任何 ISO 認證或構成任何司法管轄區的法定合規保證。
