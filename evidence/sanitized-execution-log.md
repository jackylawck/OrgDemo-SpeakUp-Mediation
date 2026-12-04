# Sanitized Execution Log & Verification Evidence (`v2.2`)

This log records sanitized execution evidence captured from a live Google Workspace sandbox deployment of `src/Code.gs` (`v2.2` Reference Implementation). All tenant domains, personal emails, Form IDs, Spreadsheet IDs, and Script IDs have been replaced with synthetic placeholders per the repository sanitization policy.

> **Verification Scope Note:** These logs verify deterministic routing, Fail-Closed COI isolation, 64-bit CaseID idempotency, and SHA-256 digest generation within Google Apps Script (V8 runtime). They do not constitute formal ISO certification or legal compliance sign-off.

---

## 1. Automated Unit Test Run (`testGovernanceLogicUnit`)

* **Runtime:** Google Apps Script V8 (`Asia/Hong_Kong`)
* **Duration:** `0.398 s`
* **Side Effects:** Zero (pure dry-run against mock configuration)

```text
2:06:53 PM  Notice  Execution started
2:06:53 PM  Info    ✅ 全部 5 大單元測試組（COI / 64-bit CaseID / 格式化 / 雙軌 Payload / 重試模板）全數通過！
2:06:54 PM  Notice  Execution completed

```

---

## 2. Precision Trigger Installation & Schema Validation (`installGovernanceTriggers`)

* **Duration:** `6.485 s`
* **Pre-Flight Checks:** Validated all 8 Script Properties, confirmed `Asia/Hong_Kong` script timezone, and verified all required question titles on `Demo-Form-01` and `Demo-Form-02`.

```text
2:18:04 PM  Notice  Execution started
2:18:10 PM  Info    ✅ 雙表單與每日健康檢查觸發器已成功安裝！
                    ✅ 時區正確 (Asia/Hong_Kong)
                    現行專案觸發器清單：
                    - runGovernanceHealthCheck [CLOCK] src=CLOCK
                    - onGovernanceFormSubmit [ON_FORM_SUBMIT] src=DEMO_FORM_MED_ID_PLACEHOLDER
                    - onGovernanceFormSubmit [ON_FORM_SUBMIT] src=DEMO_FORM_WB_ID_PLACEHOLDER
2:18:11 PM  Notice  Execution completed

```

---

## 3. End-to-End (E2E) Live Submission Verification

Three live submissions were executed via incognito browser sessions. Execution logs intentionally omit plaintext form narratives (aligned with HK PDPO DPP4 log-redaction controls).

| Run ID | Source Form | COI Gate Input | Target Vault Written | CaseID (Prefix + 64-bit Hex) | Status Reconciled | Isolation Check | SHA-256 Audit Digest (Truncated) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **E2E-01** | `Demo-Form-01` (Anon) | `否（一般會務或職員事宜）` | `Secretariat_Cases` | `WB-SEC-E258F...` | `Pending Review | NOTIFIED` | `Supervisory_Board_Only` untouched | `6edae724fa1227bc...dcef52f37` |
| **E2E-02** | `Demo-Form-01` (Anon) | `是（涉及理事會、秘書處或高層）` | `Supervisory_Board_Only_Cases` | `WB-SUP-D5D69...` | `Pending Review (COI_ISOLATED) | NOTIFIED` | `Secretariat_Cases` untouched | `a5bd406e048ef4f4...659925f1f` |
| **E2E-03** | `Demo-Form-02` (Auth) | `否（由秘書處或認可調解員安排）` | `Mediation_Cases` | `MED-5F77149A...` | `Intake Scheduled | NOTIFIED` | Excluded from WB vaults | `c7bd68b5785f1962...71b8a732` |

### Sanitized Post-Error Recovery Verification

During initial sandbox setup, an intentionally mismatched spreadsheet ID triggered `onGovernanceFormSubmit`'s fail-fast exception handler:

* **Observed Behavior:** Engine logged only error code (`Illegal spreadsheet id or key`), alerted Supervisory Chair via `ROUTING_EXCEPTION`, and aborted without silent partial writes.
* **Post-Fix Behavior:** After correcting `ScriptProperties` and refreshing cache via `installGovernanceTriggers`, both Track A branches (`WB-SEC-` and `WB-SUP-`) executed cleanly.




這樣一來，`OrgDemo-SpeakUp-Mediation`、`OrgDemo-CouncilCOI` 與 `OrgDemo-PeerAppraisal-Mediation` 三個儲存庫在檔案命名、SEO/PWA 配置、脫殼證據鏈與克制合規聲明上就會完全統一。需要我順手把 `README.md` 合併成跟截圖一樣的**單一中英雙語首頁版**嗎？
