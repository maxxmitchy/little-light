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
12. `package.json`: scripts include dev/build/start/preview/clean/lint, but no test, coverage, typecheck separation, or migration scripts were present. Add automated tests and reproducible database migrations.
13. `.env.example`: it documents only `GEMINI_API_KEY` and `APP_URL`, while the database layer requires `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, and `SQL_DB_NAME`. The deployment environment contract is incomplete.
14. `/api/health` reports `ok` without checking database readiness or other critical dependencies. Add liveness and readiness probes with safe, non-sensitive diagnostics.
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
24. No README or deployment runbook was found at the repository root. Add setup, secrets, migration, deploy, rollback, incident response, and data recovery instructions.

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
