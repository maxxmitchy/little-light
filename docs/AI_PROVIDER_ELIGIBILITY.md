# Little Light — AI Provider Eligibility Decision

**Decision date:** 2026-12-20  
**Audience:** Product, engineering, privacy, and safeguarding  
**Target users:** Children aged 2–6; Nigeria first, international later

## Executive decision

The current published Gemini API Additional Terms and Google Cloud Generative AI Service Specific Terms contain an age restriction for use of those services as part of an application directed towards or likely to be accessed by under-18s. Little Light is child-directed. This creates a material contractual issue that must be resolved before production child data is sent.

Important architecture distinction: a backend proxy means children do not call Gemini directly, but the Little Light application still uses Gemini at runtime through its server-side adapter. The restriction is worded around use of the service as part of the application; it is not limited to browser-to-provider requests. Parent-owned accounts, parental instructions, consent notices and carefully designed prompts are valuable safety and governance controls, but they do not by themselves change the application audience or amend Google's contract.

**Current decision: hold real-child production use pending written Google confirmation or a specific contractual route that covers this exact parent-operated, backend-mediated Little Light model.** If Google confirms eligibility in writing for the exact service, API, model, account and architecture, update this decision and the production guard. Until then, use synthetic data for Gemini development and keep deterministic child learning features available.

## Provider review

| Provider / route | Child-directed use position | Data handling requirement | Decision |
|---|---|---|---|
| Gemini Developer API | Published Additional Terms prohibit API clients directed to or likely accessed by under-18s | Paid services change data-use terms, not the age restriction | No-go |
| Google Cloud Vertex AI Generative AI | Google Cloud Generative AI Service Specific Terms contain a similar under-18 restriction | Regional processing does not remove the age restriction | No-go |
| OpenAI API + GPT-Live | OpenAI publishes specific API guidance for applications serving minors, subject to applicable law and safeguards | Personal data of children under 13 requires approved ZDR; GPT-Live sessions are ZDR-eligible | Candidate, subject to approval |
| Anthropic API | Anthropic says developers serving minors must follow additional guidelines | Exact product/model eligibility and retention terms require direct verification | Not selected yet |
| Self-hosted open-weight models | No third-party hosted-model API age clause if inference is genuinely self-hosted; model licence and infrastructure terms still apply | Keep child audio/transcripts in controlled infrastructure; secure storage, backups, and monitoring | Candidate if provider approval fails |
| Deterministic authored stories | No generative model receives child conversation data | Only collect the minimum data required for parent accounts and progress | Safe interim product mode |

## What evidence would resolve the Gemini question?

Request written clarification from Google Cloud/API support or the account team. Describe the exact flow: the adult parent authenticates, configures family rules and consent; the child uses the child-facing Little Light interface; the Little Light backend calls Gemini Live and the safeguarding classifier; no child API key is exposed; explain exactly what child audio/transcripts/context are sent and how they are retained. Ask whether this is permitted under the current Gemini API Additional Terms and, separately, under any Google Cloud/Vertex AI contract that Google proposes. Ask for the exact contractual provision or amendment, not only a general product-safety statement. A response that only confirms parental consent or prompt safeguards does not resolve the service-use restriction.

## OpenAI candidate — conditions before any child data

OpenAI is a plausible alternative because its API documentation explicitly addresses applications serving minors and defines additional legal, privacy, and safety safeguards. Confirm the applicable business/API contract and parental-consent requirements for the actual deployment.

However, the under-18 API guidance says personal data of children under 13 must not be processed without ZDR. ZDR is not an automatic setting: OpenAI documents prior approval and acceptance of additional requirements.

The OpenAI data-controls documentation lists `/v1/live/sessions` as ZDR-eligible, with session storage disabled by default. The current data-residency table lists `gpt-live-1` and `gpt-live-1.1` for US and Europe processing; a December 18, 2026 changelog announces `gpt-live-1.2`, but that model is not yet listed in the residency table, so its ZDR and regional eligibility must be confirmed. The table has no Nigeria/Africa region. `/v1/realtime` is also ZDR-eligible, but its tracing is not currently EU data-residency compliant. Europe-region GPT-Live using a model explicitly listed as supported is the first candidate to validate; it still creates cross-border processing requiring Nigerian privacy-law review.

Before adopting OpenAI:
1. Obtain written approval for ZDR for the exact API organization and project.
2. Compare \`/v1/live/sessions\` and \`/v1/realtime\` against the desired duplex voice UX, selected models, ZDR eligibility, and regional processing.
3. Confirm that the intended speech/audio pipeline and any moderation endpoints are also eligible.
4. Use privacy-preserving stable safety identifiers for each child profile/session as recommended by the API docs, using a one-way hash rather than a child's name or email.
5. Do not use stored conversations, hosted conversation state, files, or other endpoints that are not ZDR-eligible for child personal data.
6. Obtain Nigerian privacy counsel review of cross-border processing, processor terms, retention, and any required transfer safeguards.
7. Complete child-safety evaluations and independent safeguarding design review before pilot use.

If ZDR is not approved, do not send child personal data to the OpenAI API. Use synthetic data only or select a self-hosted / otherwise contractually eligible provider.

## Voice architecture implications

OpenAI GPT-Live is technically suitable for speech-to-speech interaction, but is not a drop-in replacement for Gemini Live.

A migration would require:
- A new provider adapter implementing the existing voice-provider interface.
- A server-side session bootstrap and server-to-server WebSocket connection to `wss://api.openai.com/v1/live/sessions`; the project API key remains on the backend.
- GPT-Live event translation to the existing client protocol.
- A provider-independent moderation pipeline that does not depend on the conversational model.
- Audio/transcript buffering and safety-gated playback.
- A test suite for interruption, barge-in, silence, missing transcription, network loss, session expiry, and safeguarding events.
- A new cost model based on actual audio input/output usage, active/standby duration, and concurrency.

Do not start a provider migration by merely swapping an API key or model name.

## Self-hosted alternative

If ZDR approval or contractual suitability cannot be obtained, evaluate a self-hosted stack:
- A licensed open-weight language model hosted in a selected region.
- Separate speech-to-text and text-to-speech models with child-appropriate voices.
- A deterministic rules-based safeguarding layer plus independently evaluated classifiers.
- No external model API receiving raw child audio or transcripts.
- Encryption, strict access controls, retention enforcement, and tested backups.

This reduces reliance on third-party model data terms but does not remove the need for child privacy, model-license, safety, security, and operational reviews.

## Interim development policy

Until a provider is approved:
- Gemini may be used only with fabricated names, synthetic utterances, and synthetic child profiles.
- Never use real child names, audio, transcripts, parent details, or family context in Gemini testing.
- Keep production startup blocked.
- Continue implementing provider-neutral application contracts, deterministic curriculum flows, parent controls, safeguarding records, and infrastructure tests.
- A demo or staging environment must not be accessible to real children while it uses an ineligible provider.

## Primary references

- Gemini API Additional Terms: https://ai.google.dev/gemini-api/terms
- Google Cloud Service Specific Terms: https://cloud.google.com/terms/service-terms
- OpenAI Terms of Use: https://openai.com/policies/row-terms-of-use/
- OpenAI under-18 API guidance: https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance
- OpenAI data controls and ZDR eligibility: https://developers.openai.com/api/docs/guides/your-data
- OpenAI GPT-Live WebSockets: https://developers.openai.com/api/docs/guides/voice-websockets
- OpenAI GPT-Live session lifecycle: https://developers.openai.com/api/docs/guides/live-conversations
- OpenAI data residency and regional processing: https://developers.openai.com/api/docs/guides/data-residency
- OpenAI supported countries: https://developers.openai.com/api/docs/supported-countries
- Nigeria Data Protection Act, 2023: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf

Nigeria's NDPA section 31 requires appropriate mechanisms to verify a child's age and parent/guardian consent. Sections 41–43 govern transfers of personal data outside Nigeria. An email-verified account and a self-declaration are not, by themselves, a completed guardian-verification process.

This is a technical and contractual screening, not legal advice. Obtain written provider confirmation and Nigerian legal review before processing real children's data.
