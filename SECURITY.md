# Security Policy & Operational Governance Assumptions
# 安全政策、技術邊界與運維假設說明

> **Non-Certification Notice / 非認證聲明：**  
> Software controls alone do not constitute ISO certification or statutory legal compliance. This repository provides a deterministic technical reference implementation mapped to selected principles of ISO 37002, ISO/IEC 27001/27701, HK PDPO (Cap. 486), and the HK Mediation Ordinance (Cap. 620). For full territorial boundaries and Non-AI scope-out rationale, see [`docs/COMPLIANCE_AND_REGULATORY_SCOPE.md`](./docs/COMPLIANCE_AND_REGULATORY_SCOPE.md).

---

## 1. Supported Versions / 支援版本

| Version | Status | Architecture Notes |
| :--- | :--- | :--- |
| **v2.2.x** | ✅ Active Reference | Deterministic GAS reference engine with Fail-Closed COI isolation, 64-bit idempotency, and at-least-once notification provability loop. |
| v1.0 – v2.1 | ⚠️ Superseded | Early prototype and intermediate hardening iterations. |

---

## 2. Core Technical Security & Privacy Controls / 核心資安與私隱控制項

* **Zero-Plaintext Execution Logging (HK PDPO Cap. 486 DPP4-aligned):** `gas/Code.gs` parses form responses strictly in volatile memory and writes only non-sensitive operational metadata (`CaseID`, `COI` boolean, `Mail` dispatch status) to Apps Script / Cloud execution logs. Plaintext narratives are never logged.
* **Least-Privilege OAuth Manifest (`gas/appsscript.json`):** Restricts Google Drive access strictly to `drive.readonly` (sufficient for file-level sharing audits without granting write or delete privileges across Google Drive).
* **Tamper-Evident Audit Digests (ISO/IEC 27001-aligned):** Generates a `SHA-256` checksum across `[caseId, timestamp, category, details/applicant]` at ingestion time to surface unauthorized post-hoc edits across committee terms.
* **Zero-Inline Strict Content Security Policy (CSP):** The interactive showcase (`index.html`) enforces `default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; frame-ancestors 'none'` (zero `'unsafe-inline'`) and renders all DOM state via `textContent` to eliminate XSS vectors.
* **Runtime Secret Isolation (`PropertiesService`):** All Form IDs, Spreadsheet IDs, and officer notification addresses are loaded exclusively from Apps Script `ScriptProperties` rather than committed to source files.

---

## 3. Known Operational Assumptions & Scope Caveats / 運維假設與技術邊界

Deploying organizations and technical reviewers should account for three explicit architectural boundaries in `v2.2`:

1. **Google Drive Sharing Audit Scope (`DriveApp.getSharingAccess()`):**
   * The daily health check (`runGovernanceHealthCheck`) verifies that all three target Google Sheets maintain file-level sharing set to `DriveApp.Access.PRIVATE` (guarding against accidental link-sharing or public exposure).
   * **Scope Caveat:** File-level `getSharingAccess()` does **not** enumerate inherited permissions inside Google Shared Drives or domain-wide ACL groups. Administrators must enforce folder-level isolation (`02_Supervisory_Board_Vault`) as a mandatory go-live prerequisite and disable viewer downloading, copying, and printing on sensitive spreadsheets.
2. **Lock-Free Health Check Concurrency Protection:**
   * `runGovernanceHealthCheck` executes without acquiring `ScriptLock` so daily maintenance never blocks live form submissions.
   * **Protection Mechanism:** Two overlapping safeguards mitigate race conditions: (a) the 15-minute `STALE_PENDING_MINUTES` threshold prevents touching rows still being processed by an active submission, and (b) `updateRowStatusWithRelocate_` verifies Column A `CaseID` prior to writing Column H, automatically relocating the row via `TextFinder` if concurrent inserts shifted row indices.
3. **Triage Guidance for `STATUS_WRITE_LOST` Emergency Alerts:**
   * `sendEmergencySystemAlert_` fires per affected case whenever `updateRowStatusWithRelocate_` fails to reconcile notification status. If the Supervisory Board Chair receives repeated `STATUS_WRITE_LOST` alerts within a short window, **inspect target Google Sheet write permissions, file existence, and API quotas first** (systemic write failure) rather than investigating individual rows one by one.

---

## 4. Repository Sanitization Policy / 脫殼與零個資政策

This repository contains **zero real personal data, institutional tenant IDs, live responder URLs, or production endpoints**. All identifiers in `schemas/`, `evidence/`, `assets/`, and documentation are synthetic placeholders (`@orgdemo.local`, `DEMO_FORM_*`, `1Demo...Placeholder`).

## 5. Reporting a Security Issue / 回報安全問題

If you identify a governance bypass, COI routing flaw, or client-side security issue in this reference implementation, please open a private GitHub Security Advisory or submit an issue with sanitized reproduction steps (never include real organizational or personal data).
