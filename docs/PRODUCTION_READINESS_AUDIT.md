# Little Light — Production Readiness Audit

**Audit date:** 2026-12-20  
**Repository:** https://github.com/maxxmitchy/little-light  
**Target market:** Nigeria initially; international expansion later  
**Status:** Source review in progress; no runtime verification has yet been performed.

## Executive assessment

Little Light has a useful full-stack foundation: React 19/Vite, TypeScript, Express, Firebase Authentication, PostgreSQL/Drizzle, Gemini Live voice, a parent dashboard, a child conversation experience, a curriculum library, a PWA shell, consent records, retention metadata, and safeguarding event records.

It is not production-ready yet. The most important gaps are not visual; they concern safeguarding failure behavior, the integrity of the voice-session lifecycle, consent verification, privacy controls, operational persistence, deployment configuration, and automated verification.

This document distinguishes source-confirmed findings from items that still require runtime or infrastructure verification.

## Source-confirmed findings

### Critical — safeguarding and child experience

1. `src/server/safeguarding.ts`: when the independent Gemini classifier throws, returns malformed output, or fails to provide a parseable result, the function returns `flagged: false`. A classifier outage is therefore treated as a safe result. This must become an explicit fail-safe state that pauses or safely limits the session and records an operational safeguarding failure. It must not silently assert that the utterance is safe.
2. `src/server/voiceAdapter.ts`: child transcript chunks are flushed asynchronously using `void runSafeguardingFlush(...)`. The voice response lifecycle is not gated on completion of the safety evaluation. The transcript can therefore continue to the conversational model while evaluation is pending. Flushes also need serialization and bounded input handling so chunks cannot race or be evaluated twice.
3. `src/db/repository.ts`: `verifyPin()` returns true when no PIN hash exists. The UI has a press-and-hold fallback only when no PIN is configured, so this is not an observed bypass of an already configured PIN; nevertheless, a missing PIN must not count as successful verification. Require PIN setup before entering Child Mode, and fail closed in the verification endpoint.
4. `src/components/ChildConversationScreen.tsx`: the parent gate explicitly allows press-and-hold access when no PIN is configured. This is a friction barrier, not authentication. Child Mode should require a configured parent PIN and use the authenticated parent flow for setup.
5. `src/server/voiceAdapter.ts`: the browser sends `clientHour` and `clientDayOfWeek`, and the server trusts those values for permitted-hours checks and context selection. Derive the current time on the server using a parent-configured IANA timezone; validate daylight-saving and overnight windows.
6. Safeguarding event creation is awaited, but an event-write failure can interrupt the async handler without a clear fail-safe path. The event store, alert workflow, and caregiver-visible redaction require explicit reliability and access-control tests.

### High — backend and operational reliability

7. `server.ts`: rate limiting uses a process-local `Map`. It resets on restart, is not shared across instances, and has no bounded cleanup strategy for arbitrary client keys. Replace with a shared store or a carefully bounded platform-level enforcement design.
8. `server.ts`: WebSocket upgrades are routed by pathname but the upgrade handler does not visibly validate the Origin, apply connection quotas, or enforce a maximum payload size. Authentication happens in the first application message. Add strict Origin allowlisting, upgrade/connection limits, payload caps, start-message deadlines, and robust close cleanup.
9. `src/server/voiceAdapter.ts`: audio payloads are accepted without visible base64/PCM size validation or per-connection throughput limits. Validate message shape, byte size, audio cadence, and session state before forwarding to Gemini.
10. `src/db/index.ts`: the PostgreSQL pool is configured from four discrete `SQL_*` environment variables, has no explicit SSL policy, idle timeout, max lifetime, or shutdown handling. Production should use a validated `DATABASE_URL` contract (or a documented structured alternative), TLS where required, pool lifecycle handling, and readiness checks.
11. `src/db/repository.ts`: session rows carry `retentionExpiresAt`, and parent settings expose retention days, but no scheduled deletion/retention worker was found in the reviewed files. Expiry metadata alone does not enforce deletion.
12. Initial audit found no test or migration commands. The repository now has separate typecheck/test/migration scripts and a Node test suite; execution evidence is still pending.
13. Initial audit found an incomplete environment contract. `.env.example` now documents DATABASE_URL, legacy SQL settings, SSL, origins, pool sizing, and WebSocket limits; production values still need to be configured in Secret Manager.
14. `/api/health` remains a liveness probe; `/api/ready` now checks database connectivity and the required migration version. AI provider readiness remains blocked by the contractual eligibility decision.
15. Server errors in several API routes return `error.message` to clients. Normalize public errors and retain detailed diagnostics only in structured server logs.

### Medium — security, privacy, and product quality

16. Security headers are limited to `X-Content-Type-Options` and `Referrer-Policy`. Add a reviewed Content Security Policy, HSTS at the edge, frame policy appropriate to deployment, permissions policy, and other headers without breaking the PWA or Google sign-in.
17. Consent is currently a signed-in parent name plus affirmative checkboxes. It is useful evidence of an action but does not, by itself, verify legal guardian authority or age. Design proportionate guardian verification and consent evidence with Nigerian legal review. Avoid collecting identity documents unless necessary and properly secured.
18. Consent withdrawal is not demonstrated as a complete workflow that blocks new child sessions and triggers data deletion/retention actions.
19. Account deletion, data export, retention worker behavior, and backup deletion/expiry need end-to-end evidence.
20. Safeguarding records are included in the parent bootstrap. Caregiver-implicated cases are redacted in the repository query, but role boundaries, independent safeguarding review, and escalation routing need dedicated tests and policy review.
21. PWA caching should be reviewed to ensure no personalized API responses, child transcripts, or parent dashboard data are cached by the service worker.
22. The current timezone and locale design is not yet suitable for a Nigerian-first launch with later international expansion. Store an IANA timezone per family and keep locale, language, timezone, and region as separate settings.
23. The model identifiers and SDK request shapes used by the conversation, Live API, and safeguarding services must be checked against the exact Gemini Developer API models and SDK version enabled for the production project. Do not infer availability from a successful build.
24. A README, deployment architecture evaluation, and AI provider eligibility decision have now been added. A full incident-response and rollback runbook still needs staging validation.

## Architecture and deployment evaluation

Do not provision paid infrastructure until the workload and budget are agreed. The app has long-lived WebSocket voice sessions, so the backend must support WebSockets and remain alive for the duration of each session.

Candidate architecture:

- Frontend and API: one containerized Express/Vite application on Cloud Run or a comparable container service.
- Database: managed PostgreSQL with automated backups and tested restoration.
- Authentication: Firebase Authentication, with server-side ID-token verification.
- AI: a provider whose written terms permit child-directed applications; Gemini is development-only with synthetic data and must not process real child sessions.
- Secrets: managed secret storage, not committed environment files.
- Scheduled retention: a scheduled job/worker with durable locking and audit records.
- Observability: structured logs, error reporting, uptime/readiness checks, and budget alerts.

Cloud Run has request-based billing and a free tier, and is available in Johannesburg. Cloud SQL for PostgreSQL is also available in Johannesburg, but its baseline database cost can dominate a small application's bill. Compare the total monthly cost of Cloud Run + Cloud SQL against Cloud Run + a managed PostgreSQL provider before choosing. A lower-cost external database may introduce cross-region latency and international data-transfer considerations; assess Nigerian data-protection and cross-border transfer requirements before storing children's personal data outside Nigeria.

Initial deployment region to evaluate: `africa-south1` (Johannesburg), subject to measured latency from Nigerian users, service availability, database placement, and total cost. Do not assume Lagos has a Google Cloud region.

## Wave plan and release gates

### Wave 0 — Audit and baseline
- Inventory repository, environment variables, database schema/migrations, workflows, model identifiers, API routes, and PWA caching.
- Establish lint/typecheck/build/test commands.
- Capture baseline CI and deployment status.
- Produce a costed hosting comparison and a deployment runbook.

### Wave 1 — Child safety and security
- Fail-safe safeguarding classifier state and session pause.
- Serialize transcript moderation and prevent unreviewed speech from reaching ordinary AI flow.
- Secure parent PIN setup and verification.
- Harden WebSocket origin, payload, connection, and session controls.
- Derive allowed-hours enforcement from server time and family timezone.
- Add rate limits and tests for abuse and failure paths.

### Wave 2 — Privacy and data governance
- Guardian verification and versioned consent evidence.
- Consent withdrawal and session blocking.
- Scheduled retention deletion and auditable deletion.
- Parent export, account deletion, and child-profile deletion.
- PWA cache privacy review and cross-border data assessment.

### Wave 3 — Reliability and operations
- Durable voice-session state transitions and cleanup.
- Database pool lifecycle, migrations, backups, and restore tests.
- Structured logs, monitoring, alerts, cost controls, and health/readiness.
- Gemini model compatibility and bounded retries/timeouts.
- Load and concurrency testing.

### Wave 4 — Quality assurance and deployment
- Unit, API, database, safeguarding, WebSocket, and browser tests.
- Accessibility, mobile/PWA, and real-device voice tests.
- Staging deployment, smoke tests, rollback rehearsal, and production launch checklist.

## Acceptance gates

Little Light must not be declared production-ready until:
- No safeguarding classifier/provider/storage failure is interpreted as a safe result.
- Child voice input cannot bypass or race the safeguarding gate.
- Child Mode cannot be entered without a configured parent gate.
- All parent/child/session data access is ownership-checked and tested.
- WebSocket connections are authenticated, origin-checked, bounded, and rate-limited.
- Retention and deletion execute and are verified in tests.
- Backups and restoration are tested.
- The exact production Gemini model identifiers and SDK calls are verified against the target project.
- CI passes the complete test suite and deployment smoke tests.
- Privacy notices, consent flows, safeguarding escalation, and cross-border data processing have been reviewed by qualified Nigerian counsel/privacy specialists.

## Audit limitations

This is a source-code review of the default branch. It is not a penetration test, legal opinion, live Gemini API compatibility test, database migration execution, or production load test. Those require an executable environment, project access, and controlled test data.


## Additional release blocker — AI provider contractual eligibility

A review of the current provider terms found a launch-blocking restriction that supersedes the original architecture recommendation:

- The Gemini API Additional Terms effective March 23, 2026 state that API clients must not be directed towards or likely to be accessed by people under 18.
- Google Cloud's Generative AI Service Specific Terms contain a comparable under-18 restriction.
- Little Light is expressly designed for ages 2–6. A paid Gemini API plan, Cloud Run deployment, Vertex AI migration, or additional parental-consent UI does not remove this contractual restriction.

**Decision: Gemini is development-only for synthetic data. Do not use Gemini API or Google Cloud Generative AI for real Little Light child sessions. Production launch is blocked until a provider with compatible terms is selected and approved.**

### Candidate provider review — OpenAI API

OpenAI is a plausible candidate, not yet an approved production decision:

- The OpenAI Services Agreement permits minors to use OpenAI Services with parent or guardian consent.
- OpenAI's under-18 API guidance requires additional safeguards and says not to process personal data of children under 13 without Zero Data Retention (ZDR).
- OpenAI documents the `/v1/realtime` endpoint as ZDR-eligible. ZDR requires prior approval and acceptance of additional requirements; it must be confirmed on the actual API organization and project before any real child data is sent.
- Nigeria is listed as a supported API country.
- OpenAI's currently documented regional processing options do not include Nigeria or Africa for Realtime; this creates a cross-border processing issue requiring Nigerian privacy-law review and appropriate contractual safeguards.
- The Realtime API is a viable technical replacement for speech-to-speech, but it is not a drop-in replacement for Gemini Live. A new adapter, moderation design, safety evaluation, and real-device voice test suite are required.

### Alternatives

1. A provider that gives written confirmation that child-directed applications for ages 2–6 are permitted, plus acceptable data-processing and retention commitments.
2. Self-hosted open-weight language, speech-recognition, and speech-synthesis models in a chosen region. This avoids sending child conversation content to a third-party model API, but introduces infrastructure, model-license, moderation, and operational responsibilities.
3. A deterministic, human-authored story and learning experience with no generative processing of child conversations until a compliant provider is approved.

### Required approval gate

Before connecting any provider to real children:
- Obtain written confirmation of child-directed use eligibility for the exact service, model, account, and region.
- Confirm the required ZDR or equivalent retention setting is actually approved and active.
- Review data residency, subprocessors, cross-border transfers, and incident-notification terms.
- Complete Nigerian child privacy and safeguarding legal review.
- Test moderation, disclosure handling, refusal behavior, session closure, and parent controls using synthetic data first.

Do not send real children's voices, transcripts, names, family details, or other personal data to Gemini or an unapproved alternative provider.


## Implementation update — 2026-12-20

The following changes have been committed directly to the default branch after the initial source review. They are code changes, not yet runtime-verified:

- Safeguarding classifier errors and malformed output now produce an explicit critical unknown-risk result; high/critical events and classifier outages pause sessions.
- Generated voice audio and output transcription are buffered until the complete available child transcript is checked. Missing transcripts after a detected interruption are treated as an unknown-risk condition and generated output is withheld.
- Child Mode requires a configured parent PIN; missing PIN verification fails closed; PIN attempts are serialized and locked for 15 minutes after five failures.
- The voice session boundary checks for a configured parent PIN and current consent, not just the UI.
- WebSocket origins, connection count, message schema, payload size, and startup deadline are bounded.
- API rate limits are stored in PostgreSQL so they work across service instances.
- Child allowed hours are calculated server-side using a parent-configured IANA timezone, including overnight windows.
- Only one active voice session per parent is permitted; failed startup and stale sessions are cleaned up.
- Consent policy is versioned to 1.2; proactive engagement is now opt-in by default; a verified account email is required to record consent.
- Parents can withdraw consent, which blocks new sessions, closes active sessions, and purges conversation summaries. Parents can export family data and request account deletion; account deletion is retried by the scheduled maintenance job.
- PostgreSQL migrations, readiness checks, retention/rate-limit maintenance, a CI workflow, unit tests, a Dockerfile, and deployment documentation have been added.
- Production startup is deliberately blocked while the only implemented AI provider is Gemini, because the published terms prohibit its use in a child-directed app.

### Verification still outstanding

- No GitHub Actions run or commit status was returned during this review; the new workflow has not been confirmed green.
- No local dependency installation, typecheck, test run, production build, migration execution, database backup/restore, or deployment smoke test has been performed.
- Voice moderation still requires provider-specific real-time event-ordering tests on real devices; a source review cannot prove that every audio/transcript timing edge case is safe.
- Guardian verification beyond a verified account email remains an open release gate. NDPA section 31 requires appropriate mechanisms to verify age and parental/guardian consent; an email check and self-declaration are not enough to claim that verification is complete. Nigerian privacy counsel review and safeguarding escalation procedures with named human owners also remain open. High-risk and caregiver-implicated records are hidden from the standard parent dashboard/export, but this build does not yet notify or route them to an independent safeguarding professional. Do not describe these records as human-escalated.
- The production provider must be approved contractually and technically before any real child data is processed.

- A rolling 24-hour family voice-time cap (default 60 minutes, configurable up to 480) now limits aggregate usage across children. A separate 90-day usage ledger survives conversation-history purges and retention expiry; interrupted sessions are counted conservatively so reconnects cannot reset the budget.
