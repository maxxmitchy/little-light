# Little Light — Product & Production Roadmap

**Living document:** update this file whenever a roadmap item changes.
**Last reviewed:** 2026-12-20 (after AI Studio push `e6cbc52`)
**Repository:** https://github.com/maxxmitchy/little-light
**Initial market:** Nigeria
**Expansion:** International, after localisation and compliance review
**Primary audience:** Children aged 2–6, with parents/guardians as account owners and paying customers.

> Progress labels mean: **Implemented** = code exists; **Verified** = automated or operational evidence exists; **Blocked** = a release dependency remains; **Planned** = not yet implemented. A feature is not production-ready merely because its code has been committed.

## Product north star

Help each child grow through short, joyful, age-appropriate learning experiences, stories, play, creativity, language, emotional development and parent-child activities. Help parents see tangible developmental value without turning the product into an attention-maximising screen habit.

Success is measured by learning outcomes, parent-child activities completed, age-appropriate skill progression, content quality, parent trust, safety and retention—not minutes spent talking to an AI.

## Current overall status

| Workstream | Status | Progress estimate | Evidence / next gate |
|---|---|---:|---|
| Wave 0 — technical audit and baseline | In progress | 85% | Source audit, roadmap and baseline CI now exist; run #160 passed typecheck, unit tests, PostgreSQL migrations, maintenance smoke test and production build; lockfile and full runtime/deployment verification remain |
| Wave 1 — child safety and session security | Implemented, unverified | 65% | Fail-closed moderation, parent PIN, bounded WebSockets and session controls committed; needs typecheck, tests, adversarial and real-device validation |
| Wave 2 — privacy, consent and family controls | Partially implemented | 55% | Consent withdrawal, export, deletion and retention paths exist; guardian verification, independent escalation, privacy counsel and end-to-end tests remain |
| Wave 3 — reliability, cost and operations | Partially implemented | 45% | PostgreSQL migrations, readiness, maintenance and usage ledger exist; CI and backup/restore, deployment, load and monitoring evidence remain |
| Wave 4 — product learning experience | In progress | 45% | 10 Daily Discoveries plus all 8 Bible stories and 18 character modules now have parent-led, age-adapted practical guides; a 10-pillar curriculum map with 29 skills and all 10 Daily Discoveries linked is now visible in the parent library; five guided learning journeys now combine the activities into 10–15 minute parent-led sessions; progress model, reviewed activity breadth and educator validation remain |
| Wave 5 — subscription and growth | Planned | 10% | Pricing and entitlement design, billing, family value reporting and subscription operations |
| Wave 6 — Nigeria localisation and international readiness | Foundation exists | 15% | Nigeria timezone and language options are represented; local language content/audio QA and country-by-country compliance remain |

These estimates are planning estimates based on repository source review, not audited delivery percentages.

---

## Wave 0 — Full technical audit and baseline

**Goal:** establish a reliable, repeatable understanding of the codebase, costs, risks and delivery status.

### Completed in source
- [x] Inventory the React/Vite/TypeScript frontend, Express/WebSocket server, Firebase Authentication, PostgreSQL/Drizzle persistence and Gemini adapter.
- [x] Review parent dashboard, child conversation experience, story/character curriculum, privacy controls and safeguarding modules.
- [x] Add production readiness audit, deployment architecture and AI provider eligibility documents.
- [x] Add Node typecheck/test/migration/maintenance scripts and GitHub Actions workflow.
- [x] Add PostgreSQL readiness checks and migration-version gate.
- [x] Record current release blockers and limitations.

### Outstanding
- [x] Resolve Vite 8 / esbuild peer dependency conflict by raising root esbuild to ^0.28.0; dependency installation now succeeds in CI.
- [ ] Add and commit a reproducible lockfile; use `npm ci` in CI after lockfile generation.
- [x] Achieve green CI for typecheck, unit tests, PostgreSQL migrations, maintenance smoke test and production build (run #160; commit `1da03cd93366a246bc0963a563f1d2ed4b12b3e5`).
- [ ] Complete route, environment, secret, schema and service-worker cache inventory.
- [x] Review AI Studio push `e6cbc52`: same-host WebSocket origin support and SQL environment fallback are retained; rate-limit table schema matches existing migration `0004_api_rate_limits.sql`.
- [x] Verify CI run #162 on `e6cbc52` passed dependency installation, typecheck, unit tests, PostgreSQL migrations, maintenance smoke test and production build.
- [ ] Run the application locally against disposable PostgreSQL and synthetic family data.
- [ ] Capture a verified baseline of startup, readiness, session lifecycle and API behavior.
- [ ] Finalise cost comparison using actual regional quotes and a monthly spend ceiling.

**Exit criteria:** reproducible dependency installation; green CI; all migrations apply to a clean database; baseline smoke tests recorded; source and operational inventory complete.

## Wave 1 — Child safety, privacy-by-design and secure interaction

**Priority: P0. No child pilot before this wave is independently reviewed and verified.**

### Implemented in source; runtime verification pending
- [x] Safeguarding classifier failure or malformed output returns an explicit unknown-risk state, not a safe result.
- [x] High/critical safeguarding events and classifier outages pause or terminate the session.
- [x] Buffer generated audio/transcript until the available output transcript passes the safety gate.
- [x] Bound transcript, audio-buffer and audio-input sizes/rates.
- [x] Require a configured parent PIN; fail closed if no PIN exists.
- [x] Lock repeated PIN failures.
- [x] Enforce current consent and parent PIN at the voice-session boundary.
- [x] Derive permitted hours from server time and parent IANA timezone.
- [x] Restrict WebSocket origins, payload size, connection count and unauthenticated upgrade rate.
- [x] Use PostgreSQL-backed rate limiting rather than a per-process map.
- [x] Enforce one active voice session per parent.
- [x] Add a rolling family voice-time cap and a separate usage ledger to prevent history deletion from resetting usage.

### Required next
- [ ] Add adversarial safeguarding tests: indirect disclosures, ambiguous language, age-appropriate phrasing, negation, multilingual utterances, false positives and false negatives.
- [ ] Prove moderation ordering under concurrent, delayed, missing and duplicated provider events.
- [ ] Verify audio is never played before required safety checks complete.
- [ ] Add tests for provider timeout, disconnect, malformed audio, oversized input, backpressure and session cleanup.
- [ ] Add tests for PIN lockout, consent revocation during a live session, timezone boundaries and overnight permitted hours.
- [ ] Revisit Firebase token-revocation policy: AI Studio changed `verifyIdToken(token, true)` to `verifyIdToken(token)` in API and voice authentication. This restores normal signature/expiry validation but no longer checks whether a token was revoked; decide and test a route-sensitive policy, especially for child voice starts and account deletion.
- [ ] Implement independent safeguarding escalation to a named, trained human owner or contracted safeguarding service. Protected database records are **not** a human escalation.
- [ ] Define urgent-risk response, response-time expectations, coverage hours, referral pathways and incident handling.
- [ ] Conduct child-safety specialist review and age-appropriate usability testing with parent/guardian oversight.

**Exit criteria:** documented safeguarding case matrix; passing adversarial and event-ordering tests; independent human escalation operational; no unresolved critical/high severity safety defects.

## Wave 2 — Privacy, guardian consent and family control

### Implemented in source; verification/legal review pending
- [x] Versioned consent record and consent renewal gate.
- [x] Proactive engagement opt-in defaults to off at consent-record level.
- [x] Parent export endpoint and interface.
- [x] Parent account deletion request and retryable maintenance processing.
- [x] Consent withdrawal blocks new sessions and removes child profiles and conversation summaries.
- [x] Voice usage metadata has a defined 90-day retention window.
- [x] Completed deletion receipts have a defined 365-day expiry.
- [x] High-risk/caregiver-implicated safeguarding records are hidden from the standard parent dashboard and export.

### Required next
- [ ] Implement proportionate, reliable guardian verification beyond email verification and self-declaration.
- [ ] Record the consent notice version, timestamp, verified adult identity/authority method, scope and withdrawal evidence.
- [ ] Design a child-friendly assent/explanation appropriate to ages 2–6 without treating assent as a substitute for guardian consent.
- [ ] Confirm deletion semantics across PostgreSQL, Firebase Auth, backups, logs, analytics and any AI provider.
- [ ] Define and publish a justified retention schedule for safeguarding records, deletion receipts, security logs and backups.
- [ ] Review service-worker and browser caching to ensure no child transcript, session or parent API data is cached.
- [ ] Complete Nigerian Data Protection Act / NDPC review, DPIA where required, processor agreements and cross-border transfer assessment.
- [ ] Add integration tests for export completeness, withdrawal idempotency, account deletion retries and retention expiry.

**Exit criteria:** guardian verification approved; consent and withdrawal end-to-end tested; retention schedule published; deletion/export evidence captured; Nigerian privacy review signed off.

## Wave 3 — Reliable, economical and observable production platform

### Implemented in source; verification pending
- [x] PostgreSQL connection configuration and readiness endpoint.
- [x] Ordered SQL migrations, including the voice usage ledger.
- [x] Maintenance command for expiry, stale sessions, usage ledger and pending account deletion.
- [x] Dockerfile and deployment architecture documentation.
- [x] Cost control through family voice-time limits.
- [x] CI PostgreSQL service container and migration/maintenance steps.

### Required next
- [ ] Make CI installation deterministic with a committed lockfile and `npm ci`.
- [ ] Add database migration rollback/forward-recovery procedures and schema compatibility checks.
- [ ] Configure automated encrypted backups and point-in-time recovery; perform a restore drill.
- [ ] Configure structured logs, error reporting, traces, uptime checks and actionable alerts.
- [ ] Add provider-independent health/readiness checks and graceful degradation.
- [ ] Test concurrent families, WebSocket scale, database pool saturation and maintenance locking.
- [ ] Configure Secret Manager, least-privilege service identities and production origin allowlists.
- [ ] Provision staging only after provider and privacy decisions; test rollback and incident response.
- [ ] Add budgets, spend alerts and per-family/provider cost dashboards.

### Economy-first deployment decision
Evaluate a small, managed container runtime plus managed PostgreSQL in the same region first. Compare Cloud Run + Cloud SQL in Johannesburg against a reputable lower-cost managed PostgreSQL alternative using total cost, backup/restore, security, latency and cross-border transfer requirements. Avoid an unmanaged single VPS for production child data merely to save a small monthly amount. Do not provision until a monthly budget ceiling and expected concurrent voice minutes are agreed.

**Exit criteria:** green CI; restore-tested database; monitoring and alert ownership; cost cap and budget alerts; staging smoke tests and rollback rehearsal complete.

## Wave 4 — Make Little Light genuinely useful to children

**Product principle:** provide a broad, structured learning companion, not an open-ended chatbot as the only experience. All core learning content should remain available deterministically even if an AI provider is unavailable.

### Learning pillars
1. **Early literacy:** phonics, letter sounds, vocabulary, listening comprehension, rhymes, storytelling and pre-reading.
2. **Early numeracy:** counting, number recognition, sorting, patterns, shapes, comparisons and simple reasoning.
3. **Science and discovery:** animals, plants, weather, the body, materials, space and everyday cause-and-effect.
4. **Language and communication:** expressive vocabulary, turn-taking, listening, describing, asking questions and multilingual exposure.
5. **Social-emotional learning:** naming feelings, calming strategies, empathy, friendship, boundaries, confidence and help-seeking.
6. **Creativity:** drawing prompts, music/rhythm, pretend play, building challenges, imaginative storytelling and open-ended making.
7. **Life skills:** routines, hygiene, safety awareness, independence, responsibility, tidying and practical problem-solving.
8. **Faith and values (family-selected):** Bible stories, prayer/reflection and character learning where parents explicitly choose this pathway. Faith content must remain configurable rather than imposed on every family.
9. **Nigerian culture and everyday life:** local foods, markets, transport, weather, festivals, family/community stories and familiar names/contexts, avoiding stereotypes.
10. **Movement and offline play:** safe movement breaks, dance, sorting household objects, nature walks and parent-led activities.

### Product increments
- [x] Build a structured curriculum map across 10 learning pillars, with skill objectives, prerequisites, age-band expectations and observable evidence.
- [x] Link all 10 current Daily Discovery activities to at least one mapped curriculum skill.
- [x] Add the curriculum map to the parent learning library, including age-specific expectations and parent-observable evidence.
- [x] Add structured parent-led learning guides for all 8 existing Bible stories: preparation, child introduction, exact parent wording, sequenced follow-up activity, example, age adaptation, learning outcome and safety note.
- [x] Add practical parent-led guides for all 18 character modules, including age adaptations and explicit safeguarding/boundary guidance.
- [x] Update the learning library UI to show guided story follow-ups and practical character activities alongside the existing age-banded narratives and objectives.
- [x] Add automated coverage tests requiring every published story and character module to have complete structured guides.
- [x] Add a deterministic, age-adapted Daily Discovery parent dashboard feature with 10 parent-child activities across literacy, numeracy, science, creativity, wellbeing, movement and social learning.
- [x] Rewrite all 10 activities as actionable mini lessons with child-friendly introductions, parent scripts, numbered steps, examples, age-specific adaptations, learning outcomes, materials, parent guidance and safety notes.
- [x] Expand the parent dashboard to show the full lesson flow instead of vague summary paragraphs.
- [x] Add automated content-quality tests requiring all 10 activities to include the full teaching structure and rejecting the previously identified vague wording.
- [x] Create five 10–15 minute guided learning journeys with short segments, age adaptations and natural stopping points.
- [ ] Add a daily "Little Discovery" that combines one story/question, one playful challenge and one offline activity.
- [ ] Add adaptive repetition: revisit skills a child finds difficult without labelling or shaming the child.
- [ ] Add interactive activities that do not require voice or an AI call: matching, sorting, counting, picture hunts, sound recognition and sequencing.
- [ ] Add parent-and-child activity cards with clear materials, duration, instructions and developmental goal.
- [ ] Add printable/offline activity packs for low-connectivity households.
- [ ] Add parent-approved weekly learning plans based on selected goals and observed progress.
- [ ] Add a simple parent report: skills introduced, activities completed, strengths noticed and suggested next activities. Avoid diagnostic claims.
- [ ] Add content review workflow, source/provenance, age rating, cultural review and safeguarding review for every published module.
- [ ] Add accessibility: audio narration, captions/transcripts for parents, large touch targets, reduced motion and low-bandwidth mode.
- [ ] Make session endings gentle and predictable; do not use streak pressure, guilt, manipulative rewards or "keep talking" prompts.

### Learning evidence
- [ ] Define observable mastery signals per skill (e.g. child can identify, match, count, explain or demonstrate).
- [ ] Use lightweight, privacy-minimising progress records; avoid retaining raw child audio by default.
- [ ] Validate learning activities with early-childhood educators and Nigerian parents.
- [ ] Measure parent-child activity completion and skill progression, not time-on-app.

**Exit criteria:** complete age-banded curriculum map; at least 4 high-quality pillars with 20+ reviewed activities each; parent weekly plan/report; educator and parent pilot feedback; offline/deterministic learning path.

## Wave 5 — Subscription value and sustainable business model

**Paying customer:** parent/family. **User:** child. Never sell child attention or behavioural data.

### Suggested packaging to test (not yet final prices)
- **Free / Explore:** small rotating selection of stories, core offline activities, one child profile and essential parent safety controls. The free tier must remain genuinely useful.
- **Family Plus:** full age-banded curriculum, multiple child profiles, weekly personalised learning plans, progress summaries, printable packs, expanded story/activity library and family routines.
- **Family Premium:** additional language packs, richer audio/story collections, educator-designed learning journeys, extended family profiles and curated seasonal learning packs.
- **Institutional / community (later):** nursery schools, churches and community programmes with adult-administered group content and appropriate organisational safeguards. No child-facing social network or child-to-child messaging.

### Subscription foundations to implement
- [ ] Feature entitlement model separate from UI visibility.
- [ ] Parent-owned subscription and family-level billing.
- [ ] Nigeria-first payment integration (evaluate Paystack and Flutterwave, fees, recurring billing support, settlement and refund workflows).
- [ ] Monthly and annual plans; transparent renewal, cancellation, grace period and failed-payment recovery.
- [ ] Trial only if unit economics support it; never make safety controls or data deletion paid features.
- [ ] Parent-facing value page showing curriculum breadth, new content and learning progress.
- [ ] Referral programme for parents with clear anti-fraud rules; no child-incentivised referrals.
- [ ] Cohort metrics for activation, parent retention, paid conversion, refunds, learning activity completion and support burden.
- [ ] Nigerian pricing research with parents before setting final Naira prices.
- [ ] International pricing, taxes, payment methods and consumer-law review before expansion.

### Ethical retention
- Use useful new content, parent-child routines and visible learning progress.
- Never use child-facing streak loss, scarcity pressure, manipulative notifications, parasocial dependency or rewards for prolonged conversation.
- Notifications go to parents, are opt-in, quiet-hour aware and low frequency.
- Parents can pause or cancel easily. Child safety and privacy controls remain available on every tier.

**Exit criteria:** subscription entitlement tests; payment sandbox and webhook idempotency; refunds/cancellation tested; clear parent value proposition; unit economics and pricing validated with Nigerian families.

## Wave 6 — Nigeria-first localisation and international readiness

- [ ] Keep English as the initial high-quality launch language.
- [ ] Build professionally reviewed Yoruba, Igbo and Hausa content packs before enabling live voice in those languages.
- [ ] Add Nigerian Pidgin only after age suitability, quality and moderation evaluation.
- [ ] Test child speech recognition separately for each language/accent; do not claim support based on text translation alone.
- [ ] Add local names, foods, places, school routines and culturally varied characters.
- [ ] Parent-selectable faith/cultural content.
- [ ] Support local date/time, currency, low-data networks and inexpensive Android devices.
- [ ] Evaluate Nigeria privacy, child protection, consumer subscription and payment obligations.
- [ ] For each new country, repeat data transfer, privacy, child consent, content and provider eligibility review.

**Exit criteria:** local-language quality thresholds met; Nigerian parent/educator review; low-end Android and low-bandwidth tests; international expansion checklist adopted.

---

## Release gates — must all be green

- [ ] Contractual eligibility confirmed in writing for every provider and exact production feature.
- [ ] No real child data is sent to an unapproved AI provider.
- [ ] Guardian verification and consent process reviewed and tested.
- [ ] Independent safeguarding escalation is staffed and operational.
- [ ] No unresolved critical/high safeguarding defects.
- [ ] CI green: install, typecheck, unit tests, database integration/migrations, maintenance, build.
- [ ] WebSocket safety and event-ordering tests green.
- [ ] Data export, deletion, retention and backup restoration verified.
- [ ] Nigerian privacy/legal review and transfer safeguards complete.
- [ ] Staging deployment, monitoring, incident response and rollback rehearsal complete.
- [ ] Parent-facing product, pricing, cancellation and support workflows tested.
- [ ] Child-facing learning content reviewed for age appropriateness, accuracy, cultural suitability and safety.

## Current next actions (ordered)

1. Fix the Vite/esbuild dependency conflict and create a lockfile; rerun CI.
2. Repair every failure revealed by typecheck, tests, migrations and maintenance execution.
3. Complete Wave 1 safeguarding test coverage and independent escalation workflow.
4. Complete Wave 2 guardian verification and privacy/legal decisions.
5. Complete Wave 3 staging, backups, observability and deployment cost validation.
6. Build Wave 4's curriculum map and first set of deterministic learning activities.
7. Add Wave 5 family subscription entitlements and Nigeria-first billing only after value is demonstrated.
8. Expand language and country support after quality and compliance gates.

## Change log

- **2026-12-20:** Rewrote all 10 Daily Discovery activities as concrete parent-led mini lessons; updated the dashboard lesson presentation and added content-quality regression tests. CI run #167 passed all configured checks.
- **2026-12-20:** Added complete parent-led learning guides for all 8 Bible stories and 18 character modules; expanded learning library UI and added automated guide coverage/safety tests. CI run #173 passed all configured checks.
- **2026-12-20:** Added a 10-pillar, age-banded curriculum map with 27 skills, prerequisites, observable evidence and parent-facing age expectations. All 10 current Daily Discovery activities are mapped to at least one skill. Added the curriculum map to the parent learning library and automated integrity/coverage tests. CI verification pending.
- **2026-12-20:** Reviewed AI Studio push `e6cbc52`. Confirmed `api_rate_limits` migration `0004_api_rate_limits.sql` already exists and matches the new Drizzle table; the initial missing-migration concern was not valid. Same-host WebSocket origin handling and structured SQL fallback are retained. CI run #162 passed all configured checks. Flagged disabled Firebase token-revocation checks for a route-sensitive security review.
- **2026-12-20:** Created living roadmap from the Wave 0 source audit and current implementation review. Recorded current code-level progress separately from runtime verification.
- **2026-12-20:** Resolved the Vite 8.4.4 / esbuild peer dependency conflict by updating the root esbuild range to `^0.28.0`.
- **2026-12-20:** Added a deterministic Daily Discovery activity library and parent-dashboard card, with age-specific guidance and safety notes. Added unit tests for date selection, age adaptations, required guidance and immutable source data.
- **2026-12-20:** GitHub Actions run #160 passed dependency installation, TypeScript typecheck, unit tests, PostgreSQL migrations, maintenance smoke test and production build. This verifies the current CI pipeline on commit `1da03cd93366a246bc0963a563f1d2ed4b12b3e5`; it does not replace real-device, security, legal, staging or production verification.
\n- **2026-12-20:** Added five age-adapted guided learning journeys (10–14 minutes each) using deterministic Daily Discovery activities. Each segment includes parent cues, child prompts and a natural stopping point. Added parent-facing journey cards and automated duration, activity-reference and age-adaptation tests. CI run #186 pending.\n