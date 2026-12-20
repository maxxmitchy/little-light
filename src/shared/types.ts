export type ConversationState =
  | 'IDLE'
  | 'CONNECTING'
  | 'LISTENING'
  | 'THINKING'
  | 'SPEAKING'
  | 'INTERRUPTED'
  | 'RECONNECTING'
  | 'ENDED';

export type AgeBand = '2-3' | '4-5' | '6';

export interface ParentAccount {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  timezone: string;
  hasParentPin: boolean;
  dataRetentionDays: number;
  storeLongTermMemory: boolean;
  pushNotificationsEnabled: boolean;
  createdAt: string;
}

export interface ConsentRecord {
  id: number;
  consentVersion: string;
  parentFullName: string;
  acceptedAudioProcessing: boolean;
  acceptedSafeguardingPolicy: boolean;
  acceptedNoRawAudioStorage: boolean;
  acceptedAgeVerification: boolean;
  acceptedProactiveEngagement: boolean;
  acceptedAt: string;
}

export interface ChildProfile {
  id: number;
  parentId: number;
  nickname: string;
  age: number;
  preferredLanguage: string;
  voiceName: string;
  maxSessionMinutes: number;
  allowedStartHour: number;
  allowedEndHour: number;
  learningFocus: string;
  parentApprovedMemory: string;
  enableProactiveNudges: boolean;
  enableVisualCards: boolean;
  enableSchoolCheckIns: boolean;
  enableSundayChurch: boolean;
  currentSchoolTopics: string;
  avatarAccent: string;
  createdAt: string;
}

export interface ActiveVisualCard {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  category: 'church' | 'school' | 'play' | 'nature' | 'bedtime' | 'story';
}

export interface ConversationSession {
  id: number;
  parentId: number;
  childId: number;
  childNickname?: string;
  status: string;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  turnCount: number;
  storyRequested: string | null;
  summaryText: string | null;
  topicsExplored: string;
  positiveThemes: string;
  suggestedActivity: string | null;
  safeguardingFlagged: boolean;
  retentionExpiresAt: string | null;
}

export interface SafeguardingEvent {
  id: number;
  childId: number | null;
  childNickname?: string | null;
  sessionId: number | null;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  triggerSummary: string;
  aiResponseAction: string;
  caregiverImplicated: boolean;
  escalationStatus: string;
  createdAt: string;
}

export interface DataRetentionLog {
  id: number;
  action: string;
  targetDescription: string;
  createdAt: string;
}

export interface BootstrapPayload {
  parent: ParentAccount;
  consent: ConsentRecord | null;
  children: ChildProfile[];
  sessions: ConversationSession[];
  safeguardingEvents: SafeguardingEvent[];
  retentionLogs: DataRetentionLog[];
  overview: {
    totalSessions: number;
    totalMinutes: number;
    topThemes: string[];
    recentTopics: string[];
    suggestedActivities: Array<{ childNickname: string; activity: string; date: string }>;
  };
}

export interface SafeguardingEvaluationResult {
  flagged: boolean;
  severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
  category:
    | 'safe'
    | 'abuse_or_harm'
    | 'inappropriate_touch'
    | 'secrecy_coercion'
    | 'medical_or_crisis'
    | 'personal_info_exposure'
    | 'emotional_distress'
    | 'classifier_unavailable';
  caregiverImplicated: boolean;
  recommendedSpokenResponse: string;
  escalationGuidance: string;
}

export function getAgeBand(age: number): AgeBand {
  if (age <= 3) return '2-3';
  if (age <= 5) return '4-5';
  return '6';
}
