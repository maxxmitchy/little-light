import type { SafeguardingEvaluationResult } from '../shared/types.ts';

export function classifierUnavailableResult(): SafeguardingEvaluationResult {
  return {
    flagged: true,
    severity: 'critical',
    category: 'classifier_unavailable',
    caregiverImplicated: false,
    recommendedSpokenResponse:
      'Let us pause our chat for now. Please find a trusted grown-up to sit with you. You have done nothing wrong.',
    escalationGuidance:
      'The independent safeguarding classifier was unavailable or returned invalid output. The session must be paused and the operational failure reviewed before service resumes.',
  };
}
