# Proof of Work — End-to-End Verification Report (Sanitized)

This document records the functional and control verification performed against `gas/Code.gs` (`v2.2` Reference Implementation) in a live Google Workspace sandbox environment. All tenant domains, email addresses, Form IDs, and Spreadsheet IDs have been sanitized per our Demo Sanitization SOP.

> **Scope Disclaimer:** These tests verify deterministic routing, fail-closed COI isolation, idempotency logic, and SHA-256 digest generation within the Google Apps Script runtime. They do not constitute third-party ISO certification or legal compliance sign-off.

---

## 1. Automated Unit Test Harness (`testGovernanceLogicUnit`)

Executed inside Apps Script V8 runtime (`0.398s`, zero sheet/mail side effects):

| Test Suite | Scope Verified | Result |
| :--- | :--- | :---: |
| **Suite 1: Fail-Closed COI Evaluator** | Explicit `"否"` / `"No"` $\rightarrow$ Standard; `"是"` / `"Yes"`, ambiguous `"是否"`, and blank fields $\rightarrow$ Fail-Closed Escalation | ✅ PASS |
| **Suite 2: 64-Bit Deterministic CaseID** | Same `responseId` produces identical 16-hex ID; distinct inputs produce distinct IDs | ✅ PASS |
| **Suite 3: Input Normalization** | Array flattening, whitespace trimming, and null fallback handling | ✅ PASS |
| **Suite 4: Dual-Track Payload Dry-Run** | Correct target sheet ID, email recipient, prefix, and `EMAIL_PENDING` state formatting | ✅ PASS |
| **Suite 5: Actionable Retry Templates** | Context-rich retry email reconstruction for `SUP_VAULT` stale-pending recovery | ✅ PASS |

*(Insert redacted screenshot here: `![Unit Tests Passed](../assets/evidence/01_unit_tests_passed.png)`)*

---

## 2. Live End-to-End (E2E) Routing & Isolation Runs

Three live submissions were executed via anonymous/incognito Google Forms (`Demo-Form-01` & `Demo-Form-02`) after binding precision triggers (`ON_FORM_SUBMIT` + daily `09:00 Asia/Hong_Kong` `CLOCK` health check):

| Run # | Source Track | COI Gate Selection | Target Vault Written | Sanitized CaseID Pattern | Isolated Vaults Untouched? | SHA-256 Digest Generated? |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: |
| **E2E-01** | `Demo-Form-01` (Anonymous WB) | `否（一般會務或職員事宜）` | `Secretariat_Cases` | `WB-SEC-E258F...` | ✅ `Supervisory_Board_Only` empty | ✅ 64-hex digest verified |
| **E2E-02** | `Demo-Form-01` (Anonymous WB) | `是（涉及理事會、秘書處或高層）` | `Supervisory_Board_Only_Cases` | `WB-SUP-D5D69...` | ✅ `Secretariat_Cases` untouched | ✅ 64-hex digest verified |
| **E2E-03** | `Demo-Form-02` (Cap. 620 Mediation) | `否（由秘書處或認可調解員安排）` | `Mediation_Cases` | `MED-5F77149A...` | ✅ Excluded from WB vaults | ✅ 64-hex digest verified |

*(Insert redacted screenshots below—ensure URL bar IDs and test emails are masked:)*
* `![Secretariat Standard Intake](../assets/evidence/02_secretariat_intake_redacted.png)`
* `![Supervisory COI Isolation](../assets/evidence/03_supervisory_coi_redacted.png)`
* `![Mediation Intake](../assets/evidence/04_mediation_intake_redacted.png)`

---

## 3. Sanitization Verification Checklist

- [x] Replaced all sandbox Form/Sheet/Script IDs with generic placeholders.
- [x] Scrubbed all personal names, institutional domains, and test emails (`user@orgdemo.local`).
- [x] Removed live Google Form responder short links to prevent external spam against test sheets.
- [x] Verified `index.html` enforces strict zero-inline CSP (`script-src 'self'; style-src 'self'`).
