import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const parents = pgTable('parents', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  timezone: text('timezone').notNull().default('Africa/Lagos'),
  parentPinHash: text('parent_pin_hash'),
  parentPinFailedAttempts: integer('parent_pin_failed_attempts').notNull().default(0),
  parentPinLockedUntil: timestamp('parent_pin_locked_until'),
  dataRetentionDays: integer('data_retention_days').notNull().default(30),
  storeLongTermMemory: boolean('store_long_term_memory').notNull().default(false),
  pushNotificationsEnabled: boolean('push_notifications_enabled').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const consentRecords = pgTable('consent_records', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  consentVersion: text('consent_version').notNull().default('1.0'),
  parentFullName: text('parent_full_name').notNull(),
  acceptedAudioProcessing: boolean('accepted_audio_processing').notNull().default(true),
  acceptedSafeguardingPolicy: boolean('accepted_safeguarding_policy').notNull().default(true),
  acceptedNoRawAudioStorage: boolean('accepted_no_raw_audio_storage').notNull().default(true),
  acceptedAgeVerification: boolean('accepted_age_verification').notNull().default(true),
  acceptedProactiveEngagement: boolean('accepted_proactive_engagement').notNull().default(false),
  acceptedAt: timestamp('accepted_at').defaultNow().notNull(),
});

export const consentWithdrawals = pgTable('consent_withdrawals', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  consentRecordId: integer('consent_record_id')
    .references(() => consentRecords.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  withdrawnAt: timestamp('withdrawn_at').defaultNow().notNull(),
});

export const accountDeletionRequests = pgTable('account_deletion_requests', {
  id: serial('id').primaryKey(),
  uidHash: text('uid_hash').notNull().unique(),
  uid: text('uid').unique(),
  parentId: integer('parent_id').references(() => parents.id, { onDelete: 'set null' }),
  status: text('status').notNull().default('pending'),
  requestedAt: timestamp('requested_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
});

export const childProfiles = pgTable('child_profiles', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  nickname: text('nickname').notNull(),
  age: integer('age').notNull(),
  preferredLanguage: text('preferred_language').notNull().default('en-GB'),
  voiceName: text('voice_name').notNull().default('Zephyr'),
  maxSessionMinutes: integer('max_session_minutes').notNull().default(15),
  allowedStartHour: integer('allowed_start_hour').notNull().default(7),
  allowedEndHour: integer('allowed_end_hour').notNull().default(20),
  learningFocus: text('learning_focus').notNull().default('kindness,honesty,gratitude'),
  parentApprovedMemory: text('parent_approved_memory').notNull().default(''),
  enableProactiveNudges: boolean('enable_proactive_nudges').notNull().default(true),
  enableVisualCards: boolean('enable_visual_cards').notNull().default(true),
  enableSchoolCheckIns: boolean('enable_school_check_ins').notNull().default(true),
  enableSundayChurch: boolean('enable_sunday_church').notNull().default(true),
  currentSchoolTopics: text('current_school_topics').notNull().default(''),
  avatarAccent: text('avatar_accent').notNull().default('amber'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const conversationSessions = pgTable('conversation_sessions', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  childId: integer('child_id')
    .references(() => childProfiles.id, { onDelete: 'cascade' })
    .notNull(),
  status: text('status').notNull().default('active'),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  endedAt: timestamp('ended_at'),
  durationSeconds: integer('duration_seconds').notNull().default(0),
  turnCount: integer('turn_count').notNull().default(0),
  storyRequested: text('story_requested'),
  summaryText: text('summary_text'),
  topicsExplored: text('topics_explored').notNull().default(''),
  positiveThemes: text('positive_themes').notNull().default(''),
  suggestedActivity: text('suggested_activity'),
  safeguardingFlagged: boolean('safeguarding_flagged').notNull().default(false),
  retentionExpiresAt: timestamp('retention_expires_at'),
});

export const voiceUsageLedger = pgTable('voice_usage_ledger', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  sessionId: integer('session_id').notNull().unique(),
  startedAt: timestamp('started_at').notNull(),
  endedAt: timestamp('ended_at').notNull(),
  durationSeconds: integer('duration_seconds').notNull(),
  recordedAt: timestamp('recorded_at').defaultNow().notNull(),
});

export const safeguardingEvents = pgTable('safeguarding_events', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  childId: integer('child_id').references(() => childProfiles.id, { onDelete: 'set null' }),
  sessionId: integer('session_id').references(() => conversationSessions.id, { onDelete: 'set null' }),
  severity: text('severity').notNull().default('medium'),
  category: text('category').notNull(),
  triggerSummary: text('trigger_summary').notNull(),
  aiResponseAction: text('ai_response_action').notNull(),
  caregiverImplicated: boolean('caregiver_implicated').notNull().default(false),
  escalationStatus: text('escalation_status').notNull().default('logged'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dataRetentionLogs = pgTable('data_retention_logs', {
  id: serial('id').primaryKey(),
  parentId: integer('parent_id')
    .references(() => parents.id, { onDelete: 'cascade' })
    .notNull(),
  action: text('action').notNull(),
  targetDescription: text('target_description').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const apiRateLimits = pgTable(
  'api_rate_limits',
  {
    bucketKey: text('bucket_key').notNull(),
    windowEpoch: bigint('window_epoch', { mode: 'number' }).notNull(),
    requestCount: integer('request_count').notNull().default(0),
    expiresAt: timestamp('expires_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.bucketKey, table.windowEpoch] }),
    index('api_rate_limits_expires_idx').on(table.expiresAt),
  ],
);

export const parentsRelations = relations(parents, ({ many }) => ({
  consents: many(consentRecords),
  children: many(childProfiles),
  sessions: many(conversationSessions),
  safeguardingEvents: many(safeguardingEvents),
  retentionLogs: many(dataRetentionLogs),
}));

export const consentRecordsRelations = relations(consentRecords, ({ one }) => ({
  parent: one(parents, {
    fields: [consentRecords.parentId],
    references: [parents.id],
  }),
}));

export const childProfilesRelations = relations(childProfiles, ({ one, many }) => ({
  parent: one(parents, {
    fields: [childProfiles.parentId],
    references: [parents.id],
  }),
  sessions: many(conversationSessions),
  safeguardingEvents: many(safeguardingEvents),
}));

export const conversationSessionsRelations = relations(conversationSessions, ({ one, many }) => ({
  parent: one(parents, {
    fields: [conversationSessions.parentId],
    references: [parents.id],
  }),
  child: one(childProfiles, {
    fields: [conversationSessions.childId],
    references: [childProfiles.id],
  }),
  safeguardingEvents: many(safeguardingEvents),
}));

export const safeguardingEventsRelations = relations(safeguardingEvents, ({ one }) => ({
  parent: one(parents, {
    fields: [safeguardingEvents.parentId],
    references: [parents.id],
  }),
  child: one(childProfiles, {
    fields: [safeguardingEvents.childId],
    references: [childProfiles.id],
  }),
  session: one(conversationSessions, {
    fields: [safeguardingEvents.sessionId],
    references: [conversationSessions.id],
  }),
}));

export const dataRetentionLogsRelations = relations(dataRetentionLogs, ({ one }) => ({
  parent: one(parents, {
    fields: [dataRetentionLogs.parentId],
    references: [parents.id],
  }),
}));
