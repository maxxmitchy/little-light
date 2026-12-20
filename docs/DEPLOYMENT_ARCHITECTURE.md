# Little Light — Deployment Architecture and Cost Evaluation

**Target:** Nigeria first; international expansion later  
**Status:** Recommended architecture, not yet provisioned  
**Region under evaluation:** `africa-south1` (Johannesburg)

## Recommendation

Use a single-region Google Cloud deployment initially:

- **Web/API/voice gateway:** Cloud Run in `africa-south1`.
- **Database:** Cloud SQL for PostgreSQL in `africa-south1`, in the same region as Cloud Run.
- **Authentication:** Firebase Authentication.
- **Secrets:** Google Secret Manager.
- **Scheduled maintenance:** Cloud Run Job invoked by Cloud Scheduler.
- **Backups:** Cloud SQL automated backups and point-in-time recovery; perform and record restore drills.
- **AI:** A child-permitted provider only after its terms, data-retention controls, and cross-border processing have been approved. Gemini must not process real child data.

This keeps the app and primary database in one African region, avoids operating PostgreSQL on an unmanaged VM, supports the current Express/WebSocket architecture, and gives us a path to scale without rewriting the app.

Johannesburg is the nearest listed Google Cloud region for this design; it is not a Nigerian data centre. Storing data in South Africa is still cross-border processing from Nigeria. NDPA sections 41–43 require an appropriate transfer basis and safeguards; an African region is not automatically a domestic or adequate-transfer location.

## Options compared

| Option | Cost profile | Reliability / operational burden | Decision |
|---|---|---|---|
| Cloud Run + Cloud SQL, same Johannesburg region | Cloud Run scales with active traffic; Cloud SQL is a fixed monthly baseline | Managed container runtime and managed PostgreSQL; simplest operational model | Recommended |
| Cloud Run + external managed PostgreSQL in Europe/Asia | May reduce database cost | Cross-region latency, egress, processor and transfer review; separate vendor dependency | Not first choice |
| Single VPS with app + PostgreSQL | Lowest apparent fixed cost | Single failure domain, manual patching, backups, failover and recovery | Not suitable for real child data at launch |
| Self-hosted AI on a GPU VM | High fixed compute cost and operational burden | Greater control over model-data path, but model, speech and safety operations become ours | Evaluate only if provider terms block hosted AI |

## Cost model

### Cloud Run

Cloud Run's instance-based billing free tier currently includes 240,000 vCPU-seconds and 450,000 GiB-seconds per month at reference-region rates. The free tier is shared across projects in a billing account and pricing depends on the selected region.

Little Light uses long-lived WebSocket sessions. An instance with an open WebSocket is considered active and billed using instance-based billing while the connection remains open. Therefore, voice-session minutes—not just API request count—will drive runtime cost. Cloud Run supports WebSockets, but connections are subject to the service request timeout (up to 60 minutes; default 5 minutes), and clients must handle reconnects.

### Cloud SQL

Cloud SQL pricing includes CPU, memory, storage, backups, and networking. Its pricing page shows an illustrative Enterprise dedicated-core baseline of USD $0.0413 per vCPU-hour plus USD $0.007 per GiB-hour for memory at the displayed base rates. A 1-vCPU, 3.75-GiB instance at those base rates costs approximately the following. High availability applies separate HA rates for CPU and memory (double the displayed base rates), before storage and other charges:

`(0.0413 + (3.75 × 0.007)) × 730 = USD $49.31/month`

This is an illustrative baseline, not a Johannesburg quote. The actual price depends on the selected region, machine series, edition, storage, backups, network use, and availability configuration. Use the Cloud Pricing Calculator with `africa-south1` before provisioning.

Do not choose a shared-core database purely to minimize the bill for production. It is a constrained development/low-risk option, not the recommended production baseline for a service storing children's profiles, consent evidence, session summaries, and safeguarding records.

### Practical budget expectation

Plan for a fixed database baseline plus variable Cloud Run, network, monitoring, backups, and AI usage. Cloud Run may be inexpensive at low traffic, but Cloud SQL is not scale-to-zero. AI voice usage may become the largest variable cost after launch.

Do not provision until a monthly spending ceiling and expected monthly voice minutes are agreed. Set budget alerts before enabling real users.

## Runtime configuration

Initial Cloud Run settings to test in staging:
- Region: `africa-south1`.
- Request timeout: 60 minutes; child sessions are capped below this at 45 minutes.
- Minimum instances: 0 initially; test cold-start behavior before launch.
- Maximum instances: explicit cap based on concurrency and cost tests.
- Concurrency: tune for WebSocket memory and CPU; do not use the default blindly.
- Cloud SQL: same region; use the Cloud SQL connection integration or private IP as appropriate.
- Secrets: Secret Manager references; never bake secrets into the image.
- Service account: least-privilege access to Cloud SQL, Secret Manager, logging, and Firebase Admin verification.
- Ingress: HTTPS only; allow only intended application origins.
- Backups: automated backups and PITR; test restore into a separate instance.
- Alerts: budget, 5xx rate, database connection saturation, readiness failure, WebSocket disconnect rate, and AI provider failures.

Cloud Run WebSocket connections are stateful on one instance, but subsequent connections are not guaranteed to land on the same instance. Do not store session state only in process memory. Use PostgreSQL for durable state and an external shared store if cross-instance coordination is needed.

## Deployment sequence

1. Obtain approval for the selected AI provider and its child-data retention controls.
2. Create the Google Cloud project, billing budget, and service account.
3. Provision Cloud SQL PostgreSQL in `africa-south1`.
4. Store database and provider secrets in Secret Manager.
5. Run `npm run db:migrate` as a controlled release step before the new revision receives traffic.
6. Build and deploy the Cloud Run service with the 60-minute timeout and explicit instance/concurrency caps.
7. Create a Cloud Run Job for `npm run ops:maintenance`.
8. Schedule the maintenance job every 15 minutes initially to enforce retention, clear rate-limit buckets, close stale sessions, and retry pending account deletions.
9. Verify `/api/health`, `/api/ready`, authentication, parent PIN, child ownership, retention, and voice reconnect behavior in staging.
10. Run a database restore drill and rollback rehearsal before production traffic.

## Release constraints

- Production startup remains gated pending written confirmation that the current backend-mediated Gemini use is contractually eligible for this child-directed application.
- No real child data may be sent to Gemini or to any alternative provider before contractual eligibility and data-retention approvals are confirmed.
- Cloud Run + Cloud SQL does not itself make Little Light compliant with Nigerian privacy law. Obtain Nigerian privacy counsel review of child consent, guardian verification, cross-border transfers, retention, and safeguarding escalation.
- The region choice should be revisited as usage expands beyond Nigeria.


## Pricing and platform references

- Cloud Run pricing and instance-based free tier: https://cloud.google.com/run/pricing
- Cloud Run WebSockets, timeout, reconnect, and billing behavior: https://cloud.google.com/run/docs/triggering/websockets
- Cloud SQL regional CPU, memory, storage, and HA pricing: https://cloud.google.com/sql/pricing
- Nigeria Data Protection Act, 2023 (sections 31 and 41–43): https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
