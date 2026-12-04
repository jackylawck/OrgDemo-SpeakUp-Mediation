# Governance Routing Pipeline & Notification State Machine (`v2.2`)

This specification documents the deterministic execution pipeline implemented in `src/Code.gs`. Zero AI/ML inference is used at any stage.

## 1. End-to-End Deterministic Intake Pipeline

```mermaid
flowchart TD
    Submit["Google Form Submit<br/>(Demo-Form-01 / Demo-Form-02)"] --> Lock{"LockService.tryLock(15s)"}
    Lock -- "Timeout" --> Abort["🛑 Abort Mutation<br/>Send LOCK_CONTENTION_TIMEOUT Alert"]
    Lock -- "Acquired" --> Parse["Parse Answers in Memory Only<br/>(Zero Plaintext Cloud Logging)"]
    
    Parse --> COI{"evaluateCoiFailClosed_()"}
    COI -- "Explicit 'No' / '否' ONLY" --> StdRoute["Standard Vault<br/>(WB-SEC- or MED-)"]
    COI -- "Yes / Missing / Unrecognized" --> SupRoute["🔒 Supervisory Vault<br/>(WB-SUP- or MED-SUP-)"]
    
    StdRoute --> Dedup{"64-bit CaseID Dedup<br/>(Cache + Col-A TextFinder)"}
    SupRoute --> Dedup
    
    Dedup -- "Duplicate" --> Skip["Skip Duplicate Safely"]
    Dedup -- "New Case" --> Write["Persist Row + SHA-256 Digest<br/>Status: EMAIL_PENDING"]
    Write --> Quota{"MailApp Quota >= 2?"}
    
    Quota -- "Yes & Send OK" --> ReconcileOk["updateRowStatusWithRelocate_()<br/>Status: NOTIFIED"]
    Quota -- "Low / Send Error" --> ReconcileRetry["updateRowStatusWithRelocate_()<br/>Status: EMAIL_RETRY_NEEDED"]
    
    ReconcileOk -- "Row Lost" --> LostAlert["🛑 STATUS_WRITE_LOST Alert"]
    ReconcileRetry -- "Row Lost" --> LostAlert

```

## 2. Notification Provability Loop (At-Least-Once Recovery)

Every persisted row tracks its notification lifecycle explicitly in **Column H (`Status`)**:

| State Token | Meaning | Automated Next Action |
| --- | --- | --- |
| `EMAIL_PENDING` | Row persisted with SHA-256 hash; email dispatch in flight. | Reconciled immediately by `finalizeNotification_`. If stalled `> 15 mins` (e.g., mid-run timeout), recovered by `runGovernanceHealthCheck`. |
| `NOTIFIED` | Initial email dispatched and Column H verified against Column A `CaseID`. | Monitored only for 5-day SLA aging while `Pending`. |
| `EMAIL_RETRY_NEEDED` | Initial dispatch deferred due to daily quota or transient error. | `runGovernanceHealthCheck` reconstructs context-rich email from Columns A–I and retries. |
| `NOTIFIED_ON_RETRY` | Deferred notification delivered by daily health check. | Terminal notification state. |
| `NOTIFIED_ON_STALE_RECOVERY` | Stalled `EMAIL_PENDING` row recovered by daily health check. | Terminal notification state (surfaced in Health Report). |
