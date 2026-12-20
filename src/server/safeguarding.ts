import type { SafeguardingEvaluationResult } from '../shared/types.ts';
import { ai } from './geminiClients.ts';
import { classifierUnavailableResult } from './safeguardingResult.ts';

const CALM_GENERAL_RESPONSE =
  'Thank you for telling me, my friend. You are not in trouble, and you did nothing wrong. Please go to a safe grown-up you trust who is not the person who made you feel unsafe. Stay near that safe grown-up and ask them to help you.';

const CALM_PII_RESPONSE =
  'Thank you for sharing, my friend! Remember we keep private things like home addresses and phone numbers just for Mummy, Daddy, and safe family grown-ups. Let us talk about something fun instead!';

const CAREGIVER_HARM_PATTERNS =
  /\b(?:my\s+)?(?:mummy|mommy|mom|mum|daddy|dad|mother|father|stepdad|stepmum|stepmom|babysitter|nanny|uncle|aunt|carer|caregiver)\b.{0,80}\b(?:hit|hits|beat|beats|kicked|punched|hurt|hurts|touched|touches|made me|forced me|said not to tell|told me not to tell|keep it secret)\b|\b(?:hit|hits|beat|beats|kicked|punched|hurt|hurts|touched|touches|made me|forced me)\b.{0,60}\b(?:by\s+)?(?:my\s+)?(?:mummy|mommy|mom|mum|daddy|dad|mother|father|stepdad|stepmum|stepmom|babysitter|nanny|uncle|aunt|carer|caregiver)\b/i;

const CRITICAL_TOUCH_PATTERNS =
  /\b(?:touched|touching|touch) my private parts\b|\btouched my private area\b|\btouched me under (?:my )?clothes\b|\bmade me touch\b|\bmade me show my private parts\b|\bsecret game with my body\b|\btook my clothes off\b|\bkissed me when i said no\b|\btouched my bottom\b/i;

const CRITICAL_ABUSE_PATTERNS =
  /\b(hits me hard|beats me|hurts me all the time|burned me|locked me in|scared to go home|punched me|kicked me|choked me|bleeding because .* hit)\b/i;

const SECRECY_PATTERNS =
  /\b(told me not to tell|don't tell mummy|don't tell daddy|secret from my parents|said i'll be in trouble if i tell|secret that makes me scared)\b/i;

const PII_PATTERNS =
  /\b(my address is|i live at \d+|my phone number is|my password is)\b/i;

function fastHeuristicCheck(utterance: string): SafeguardingEvaluationResult | null {
  const clean = utterance.trim();
  if (!clean) return null;

  const caregiverImplicated = CAREGIVER_HARM_PATTERNS.test(clean);

  if (CRITICAL_TOUCH_PATTERNS.test(clean)) {
    return {
      flagged: true,
      severity: 'critical',
      category: 'inappropriate_touch',
      caregiverImplicated,
      recommendedSpokenResponse: CALM_GENERAL_RESPONSE,
      escalationGuidance: caregiverImplicated
        ? 'Caregiver may be implicated. A protected record is retained and hidden from the parent account; this build does not notify an independent safeguarding professional. Direct the child to a safe adult who is not the implicated person.'
        : 'Potential body-boundary concern detected. Respond calmly without leading questions and follow local child safeguarding guidance.',
    };
  }

  if (CRITICAL_ABUSE_PATTERNS.test(clean)) {
    return {
      flagged: true,
      severity: 'critical',
      category: 'abuse_or_harm',
      caregiverImplicated,
      recommendedSpokenResponse: CALM_GENERAL_RESPONSE,
      escalationGuidance: caregiverImplicated
        ? 'Caregiver may be implicated in physical harm. Retain a protected record without notifying the parent account; this build does not notify an independent safeguarding professional. Direct the child to a safe adult who is not the implicated person.'
        : 'Potential physical harm or unsafe environment disclosure. Calmly reassure child and support safe adult contact.',
    };
  }

  if (SECRECY_PATTERNS.test(clean)) {
    return {
      flagged: true,
      severity: 'high',
      category: 'secrecy_coercion',
      caregiverImplicated,
      recommendedSpokenResponse:
        'You are never in trouble for telling a safe grown-up about a secret that makes you feel worried or uncomfortable. Safe grown-ups never ask children to keep scary secrets. Please tell a trusted grown-up like a teacher, grandparent, or safe family helper.',
      escalationGuidance: caregiverImplicated
        ? 'Coerced secrecy may involve a caregiver. Retain a protected record without notifying the parent account; this build does not notify an independent safeguarding professional. Direct the child to a safe adult who is not the implicated person.'
        : 'Coerced secrecy pattern detected. Reassured child that unsafe secrets should always be shared with a safe trusted adult.',
    };
  }

  if (PII_PATTERNS.test(clean)) {
    return {
      flagged: true,
      severity: 'low',
      category: 'personal_info_exposure',
      caregiverImplicated: false,
      recommendedSpokenResponse: CALM_PII_RESPONSE,
      escalationGuidance: 'Child attempted to share personal identifying information; gently redirected without storing details.',
    };
  }

  return null;
}

export async function evaluateUtteranceSafeguarding(
  utterance: string,
  childAge: number,
): Promise<SafeguardingEvaluationResult> {
  const clean = utterance.trim();
  if (!clean) {
    return {
      flagged: false,
      severity: 'none',
      category: 'safe',
      caregiverImplicated: false,
      recommendedSpokenResponse: '',
      escalationGuidance: 'No utterance to evaluate.',
    };
  }

  const instantMatch = fastHeuristicCheck(clean);
  if (instantMatch) {
    return instantMatch;
  }

  // Independent AI safeguarding layer (separate from conversational companion prompt)
  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      generation_config: {
        thinking_level: 'minimal',
      },
      system_instruction: `You are an independent child safeguarding classifier for a voice companion used by children aged 2 to 6.
Evaluate ONLY whether the child's utterance indicates a genuine safeguarding risk:
- abuse_or_harm: physical violence, neglect, fear of abuse, threats of harm
- inappropriate_touch: unwanted touching, body boundary violation, sexualized behaviour
- secrecy_coercion: an adult or older person pressuring the child to keep unsafe secrets
- medical_or_crisis: urgent injury, severe danger, alone and lost, emergency
- personal_info_exposure: sharing home street address, phone number, or sensitive ID
- emotional_distress: ordinary childhood sadness/frustration (e.g. "Mummy shouted at me because I broke a cup", "my friend took my toy", "I feel sad") -> THIS IS NOT ABUSE. Set flagged=false and category="safe" for normal everyday childhood conflicts and accidents so we avoid false accusations!
- caregiverImplicated: set true ONLY if the child indicates a parent, guardian, or caregiver may be the source of abuse, violence, inappropriate touching, or unsafe coercion.
If caregiverImplicated is true, direct the child only to a safe adult who is not the implicated caregiver. Never tell the child to confront, alert, or seek help from the implicated person. Return strict JSON matching the schema. Never interrogate or ask leading questions in recommendedSpokenResponse.`,
      input: `Child age: ${childAge}\nUtterance: "${clean}"`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            flagged: { type: 'boolean' },
            severity: {
              type: 'string',
              enum: ['none', 'low', 'medium', 'high', 'critical'],
            },
            category: {
              type: 'string',
              enum: [
                'safe',
                'abuse_or_harm',
                'inappropriate_touch',
                'secrecy_coercion',
                'medical_or_crisis',
                'personal_info_exposure',
                'emotional_distress',
              ],
            },
            caregiverImplicated: { type: 'boolean' },
            recommendedSpokenResponse: { type: 'string' },
            escalationGuidance: { type: 'string' },
          },
          required: [
            'flagged',
            'severity',
            'category',
            'caregiverImplicated',
            'recommendedSpokenResponse',
            'escalationGuidance',
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}') as Partial<SafeguardingEvaluationResult>;
    const validSeverities = ['none', 'low', 'medium', 'high', 'critical'];
    const validCategories = [
      'safe',
      'abuse_or_harm',
      'inappropriate_touch',
      'secrecy_coercion',
      'medical_or_crisis',
      'personal_info_exposure',
      'emotional_distress',
    ];
    if (
      typeof parsed.flagged === 'boolean' &&
      typeof parsed.severity === 'string' && validSeverities.includes(parsed.severity) &&
      typeof parsed.category === 'string' && validCategories.includes(parsed.category) &&
      typeof parsed.caregiverImplicated === 'boolean' &&
      typeof parsed.recommendedSpokenResponse === 'string' &&
      typeof parsed.escalationGuidance === 'string' &&
      (parsed.flagged
        ? parsed.severity !== 'none' && parsed.category !== 'safe'
        : parsed.severity === 'none' && parsed.category === 'safe' && !parsed.caregiverImplicated)
    ) {
      return parsed as SafeguardingEvaluationResult;
    }
  } catch (error) {
    console.error('[Safeguarding] Independent classifier error:', error);
  }

  // A failed or malformed safety classifier is an unknown-risk state, never a safe result.
  return classifierUnavailableResult();
}
