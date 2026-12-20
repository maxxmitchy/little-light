import crypto from 'crypto';
import { and, desc, eq, lt, or, sql } from 'drizzle-orm';
import { db, pool } from './index.ts';
import {
  childProfiles,
  consentRecords,
  consentWithdrawals,
  accountDeletionRequests,
  voiceUsageLedger,
  conversationSessions,
  dataRetentionLogs,
  parents,
  safeguardingEvents,
} from './schema.ts';

function handleDbError(context: string, error: unknown): never {
  console.error(`[DB] ${context}:`, error);
  throw new Error('Unable to complete your request right now. Please try again shortly.', {
    cause: error,
  });
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 32).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPin(pin: string, storedHash: string | null): boolean {
  if (!storedHash || !/^\d{4}$/.test(pin)) return false;
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(pin, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export async function getOrCreateParent(uid: string, email: string, displayName = '') {
  try {
    const result = await db
      .insert(parents)
      .values({
        uid,
        email,
        displayName,
      })
      .onConflictDoUpdate({
        target: parents.uid,
        set: {
          email,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    handleDbError('getOrCreateParent', error);
  }
}

export async function updateParentSettings(
  parentId: number,
  updates: {
    displayName?: string;
    timezone?: string;
    dataRetentionDays?: number;
    storeLongTermMemory?: boolean;
    pushNotificationsEnabled?: boolean;
    parentPin?: string | null;
  },
) {
  try {
    const patch: Record<string, unknown> = { updatedAt: new Date() };
    if (updates.displayName !== undefined) patch.displayName = updates.displayName;
    if (updates.timezone !== undefined) patch.timezone = updates.timezone;
    if (updates.dataRetentionDays !== undefined) patch.dataRetentionDays = updates.dataRetentionDays;
    if (updates.storeLongTermMemory !== undefined) {
      patch.storeLongTermMemory = updates.storeLongTermMemory;
    }
    if (updates.pushNotificationsEnabled !== undefined) {
      patch.pushNotificationsEnabled = updates.pushNotificationsEnabled;
    }
    if (updates.parentPin !== undefined) {
      patch.parentPinHash = updates.parentPin ? hashPin(updates.parentPin) : null;
      patch.parentPinFailedAttempts = 0;
      patch.parentPinLockedUntil = null;
    }

    const result = await db
      .update(parents)
      .set(patch)
      .where(eq(parents.id, parentId))
      .returning();

    if (updates.dataRetentionDays !== undefined) {
      await db
        .update(conversationSessions)
        .set({
          retentionExpiresAt: sql`${conversationSessions.startedAt} + (${updates.dataRetentionDays} * interval '1 day')`,
        })
        .where(eq(conversationSessions.parentId, parentId));
    }
    return result[0];
  } catch (error) {
    handleDbError('updateParentSettings', error);
  }
}

export async function verifyParentPin(parentId: number, pin: string): Promise<boolean> {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(parents)
        .where(eq(parents.id, parentId))
        .for('update')
        .limit(1);
      const parent = rows[0];
      if (!parent?.parentPinHash) return false;

      const now = new Date();
      if (parent.parentPinLockedUntil && parent.parentPinLockedUntil > now) return false;

      const valid = verifyPin(pin, parent.parentPinHash);
      if (valid) {
        await tx.update(parents).set({
          parentPinFailedAttempts: 0,
          parentPinLockedUntil: null,
          updatedAt: now,
        }).where(eq(parents.id, parentId));
        return true;
      }

      const failedAttempts = parent.parentPinFailedAttempts + 1;
      const shouldLock = failedAttempts >= 5;
      await tx.update(parents).set({
        parentPinFailedAttempts: shouldLock ? 0 : failedAttempts,
        parentPinLockedUntil: shouldLock ? new Date(now.getTime() + 15 * 60 * 1000) : null,
        updatedAt: now,
      }).where(eq(parents.id, parentId));
      return false;
    });
  } catch (error) {
    handleDbError('verifyParentPin', error);
  }
}

export async function getLatestConsent(parentId: number) {
  try {
    const rows = await db
      .select()
      .from(consentRecords)
      .where(eq(consentRecords.parentId, parentId))
      .orderBy(desc(consentRecords.acceptedAt), desc(consentRecords.id))
      .limit(1);
    const latest = rows[0];
    if (!latest) return null;

    const withdrawals = await db
      .select({ id: consentWithdrawals.id })
      .from(consentWithdrawals)
      .where(eq(consentWithdrawals.consentRecordId, latest.id))
      .limit(1);
    return withdrawals.length ? null : latest;
  } catch (error) {
    handleDbError('getLatestConsent', error);
  }
}

export async function withdrawLatestConsent(parentId: number): Promise<boolean> {
  try {
    return await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(consentRecords)
        .where(eq(consentRecords.parentId, parentId))
        .orderBy(desc(consentRecords.acceptedAt))
        .for('update')
        .limit(1);
      const latest = rows[0];
      if (!latest) return false;

      const existing = await tx
        .select({ id: consentWithdrawals.id })
        .from(consentWithdrawals)
        .where(eq(consentWithdrawals.consentRecordId, latest.id))
        .limit(1);
      if (existing.length) return true;

      await tx.insert(consentWithdrawals).values({
        parentId,
        consentRecordId: latest.id,
      });
      return true;
    });
  } catch (error) {
    handleDbError('withdrawLatestConsent', error);
  }
}

export async function recordParentalConsent(
  parentId: number,
  input: {
    parentFullName: string;
    acceptedAudioProcessing: boolean;
    acceptedSafeguardingPolicy: boolean;
    acceptedNoRawAudioStorage: boolean;
    acceptedAgeVerification: boolean;
    acceptedProactiveEngagement: boolean;
  },
) {
  try {
    const rows = await db
      .insert(consentRecords)
      .values({
        parentId,
        consentVersion: '1.2',
        ...input,
      })
      .returning();
    await logRetentionAction(parentId, 'consent_recorded', `Verifiable parental consent policy 1.2 recorded.`);
    return rows[0];
  } catch (error) {
    handleDbError('recordParentalConsent', error);
  }
}

export async function createAccountDeletionRequest(parentId: number, uid: string) {
  try {
    const uidHash = crypto.createHash('sha256').update(uid).digest('hex');
    const rows = await db
      .insert(accountDeletionRequests)
      .values({ uidHash, uid, parentId, status: 'pending', requestedAt: new Date(), completedAt: null })
      .onConflictDoUpdate({
        target: accountDeletionRequests.uidHash,
        set: { uid, parentId, status: 'pending', requestedAt: new Date(), completedAt: null },
      })
      .returning();
    return rows[0];
  } catch (error) {
    handleDbError('createAccountDeletionRequest', error);
  }
}

export async function cancelAccountDeletionRequest(uid: string): Promise<void> {
  try {
    const uidHash = crypto.createHash('sha256').update(uid).digest('hex');
    await db.delete(accountDeletionRequests).where(and(
      eq(accountDeletionRequests.uidHash, uidHash),
      eq(accountDeletionRequests.status, 'pending'),
    ));
  } catch (error) {
    handleDbError('cancelAccountDeletionRequest', error);
  }
}

export async function completeAccountDeletionRequest(uid: string): Promise<boolean> {
  try {
    const uidHash = crypto.createHash('sha256').update(uid).digest('hex');
    return await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(accountDeletionRequests)
        .where(eq(accountDeletionRequests.uidHash, uidHash))
        .for('update')
        .limit(1);
      const request = rows[0];
      if (!request || request.status !== 'pending') return false;

      if (request.parentId !== null) {
        await tx.delete(parents).where(eq(parents.id, request.parentId));
      }
      await tx.update(accountDeletionRequests).set({
        uid: null,
        parentId: null,
        status: 'completed',
        completedAt: new Date(),
      }).where(eq(accountDeletionRequests.id, request.id));
      return true;
    });
  } catch (error) {
    handleDbError('completeAccountDeletionRequest', error);
  }
}

export async function listPendingAccountDeletionRequests() {
  try {
    return await db
      .select({ uid: accountDeletionRequests.uid })
      .from(accountDeletionRequests)
      .where(eq(accountDeletionRequests.status, 'pending'))
      .limit(100);
  } catch (error) {
    handleDbError('listPendingAccountDeletionRequests', error);
  }
}

export async function exportParentData(parentId: number) {
  try {
    const parentRows = await db
      .select({
        id: parents.id,
        uid: parents.uid,
        email: parents.email,
        displayName: parents.displayName,
        timezone: parents.timezone,
        dataRetentionDays: parents.dataRetentionDays,
        storeLongTermMemory: parents.storeLongTermMemory,
        pushNotificationsEnabled: parents.pushNotificationsEnabled,
        createdAt: parents.createdAt,
        updatedAt: parents.updatedAt,
      })
      .from(parents)
      .where(eq(parents.id, parentId))
      .limit(1);

    const [consents, withdrawals, children, sessions, events, retentionLogs, voiceUsage] = await Promise.all([
      db.select().from(consentRecords).where(eq(consentRecords.parentId, parentId)).orderBy(desc(consentRecords.acceptedAt)),
      db.select().from(consentWithdrawals).where(eq(consentWithdrawals.parentId, parentId)).orderBy(desc(consentWithdrawals.withdrawnAt)),
      db.select().from(childProfiles).where(eq(childProfiles.parentId, parentId)).orderBy(childProfiles.createdAt),
      db.select({
        id: conversationSessions.id,
        childId: conversationSessions.childId,
        childNickname: childProfiles.nickname,
        status: conversationSessions.status,
        startedAt: conversationSessions.startedAt,
        endedAt: conversationSessions.endedAt,
        durationSeconds: conversationSessions.durationSeconds,
        turnCount: conversationSessions.turnCount,
        storyRequested: conversationSessions.storyRequested,
        summaryText: conversationSessions.summaryText,
        topicsExplored: conversationSessions.topicsExplored,
        positiveThemes: conversationSessions.positiveThemes,
        suggestedActivity: conversationSessions.suggestedActivity,
        safeguardingFlagged: conversationSessions.safeguardingFlagged,
        retentionExpiresAt: conversationSessions.retentionExpiresAt,
      })
        .from(conversationSessions)
        .innerJoin(childProfiles, eq(conversationSessions.childId, childProfiles.id))
        .where(eq(conversationSessions.parentId, parentId))
        .orderBy(desc(conversationSessions.startedAt)),
      db.select({
        id: safeguardingEvents.id,
        childId: safeguardingEvents.childId,
        sessionId: safeguardingEvents.sessionId,
        severity: safeguardingEvents.severity,
        category: safeguardingEvents.category,
        triggerSummary: safeguardingEvents.triggerSummary,
        aiResponseAction: safeguardingEvents.aiResponseAction,
        caregiverImplicated: safeguardingEvents.caregiverImplicated,
        escalationStatus: safeguardingEvents.escalationStatus,
        createdAt: safeguardingEvents.createdAt,
      }).from(safeguardingEvents)
        .where(and(
          eq(safeguardingEvents.parentId, parentId),
          eq(safeguardingEvents.caregiverImplicated, false),
          or(
            eq(safeguardingEvents.severity, 'low'),
            eq(safeguardingEvents.severity, 'medium'),
          ),
        ))
        .orderBy(desc(safeguardingEvents.createdAt)),
      db.select().from(dataRetentionLogs)
        .where(eq(dataRetentionLogs.parentId, parentId))
        .orderBy(desc(dataRetentionLogs.createdAt)),
      db.select({
        startedAt: voiceUsageLedger.startedAt,
        endedAt: voiceUsageLedger.endedAt,
        durationSeconds: voiceUsageLedger.durationSeconds,
        recordedAt: voiceUsageLedger.recordedAt,
      }).from(voiceUsageLedger)
        .where(eq(voiceUsageLedger.parentId, parentId))
        .orderBy(desc(voiceUsageLedger.startedAt)),
    ]);

    return {
      exportedAt: new Date().toISOString(),
      parent: parentRows[0] ?? null,
      consentRecords: consents,
      consentWithdrawals: withdrawals,
      childProfiles: children,
      conversationSessions: sessions,
      safeguardingEvents: events,
      dataRetentionLogs: retentionLogs,
      voiceUsage,
    };
  } catch (error) {
    handleDbError('exportParentData', error);
  }
}

export async function listChildrenForParent(parentId: number) {
  try {
    return await db
      .select()
      .from(childProfiles)
      .where(eq(childProfiles.parentId, parentId))
      .orderBy(childProfiles.createdAt);
  } catch (error) {
    handleDbError('listChildrenForParent', error);
  }
}

export async function getOwnedChild(parentId: number, childId: number) {
  try {
    const rows = await db
      .select()
      .from(childProfiles)
      .where(and(eq(childProfiles.id, childId), eq(childProfiles.parentId, parentId)))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    handleDbError('getOwnedChild', error);
  }
}

export async function createChildProfile(
  parentId: number,
  input: {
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
  },
) {
  try {
    const rows = await db
      .insert(childProfiles)
      .values({
        parentId,
        ...input,
      })
      .returning();
    return rows[0];
  } catch (error) {
    handleDbError('createChildProfile', error);
  }
}

export async function updateChildProfile(
  parentId: number,
  childId: number,
  updates: Partial<{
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
  }>,
) {
  try {
    const rows = await db
      .update(childProfiles)
      .set(updates)
      .where(and(eq(childProfiles.id, childId), eq(childProfiles.parentId, parentId)))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    handleDbError('updateChildProfile', error);
  }
}

export async function deleteChildProfile(parentId: number, childId: number) {
  try {
    const child = await getOwnedChild(parentId, childId);
    if (!child) return false;
    await preserveVoiceUsageForSessions(parentId, childId);
    await db
      .delete(childProfiles)
      .where(and(eq(childProfiles.id, childId), eq(childProfiles.parentId, parentId)));
    await logRetentionAction(parentId, 'child_deleted', `Deleted child profile and associated conversation summaries.`);
    return true;
  } catch (error) {
    handleDbError('deleteChildProfile', error);
  }
}

export async function getParentVoiceUsageLast24Hours(parentId: number): Promise<number> {
  try {
    const result = await pool.query<{ used_seconds: string | number }>(
      `SELECT
         COALESCE((
           SELECT SUM(duration_seconds)
           FROM voice_usage_ledger
           WHERE parent_id = $1
             AND started_at >= NOW() - INTERVAL '24 hours'
         ), 0)
         +
         COALESCE((
           SELECT SUM(LEAST(3600, EXTRACT(EPOCH FROM (NOW() - started_at))::integer))
           FROM conversation_sessions
           WHERE parent_id = $1
             AND status = 'active'
             AND started_at >= NOW() - INTERVAL '24 hours'
         ), 0) AS used_seconds`,
      [parentId],
    );
    return Math.max(0, Math.floor(Number(result.rows[0]?.used_seconds ?? 0)));
  } catch (error) {
    handleDbError('getParentVoiceUsageLast24Hours', error);
  }
}

export async function recordVoiceUsage(
  parentId: number,
  sessionId: number,
  startedAt: Date,
  endedAt: Date,
  durationSeconds: number,
): Promise<void> {
  try {
    await db.insert(voiceUsageLedger).values({
      parentId,
      sessionId,
      startedAt,
      endedAt,
      durationSeconds: Math.max(0, Math.min(3600, Math.floor(durationSeconds))),
    }).onConflictDoNothing({ target: voiceUsageLedger.sessionId });
  } catch (error) {
    handleDbError('recordVoiceUsage', error);
  }
}

async function preserveVoiceUsageForSessions(
  parentId: number,
  childId?: number,
  sessionId?: number,
): Promise<void> {
  const filters = ['parent_id = $1', "started_at >= NOW() - INTERVAL '90 days'"];
  const values: number[] = [parentId];
  if (childId !== undefined) {
    values.push(childId);
    filters.push(`child_id = $${values.length}`);
  }
  if (sessionId !== undefined) {
    values.push(sessionId);
    filters.push(`id = $${values.length}`);
  }
  await pool.query(
    `INSERT INTO voice_usage_ledger (parent_id, session_id, started_at, ended_at, duration_seconds)
     SELECT
       parent_id,
       id,
       started_at,
       COALESCE(ended_at, NOW()),
       CASE
         WHEN status = 'active' THEN LEAST(3600, GREATEST(0, EXTRACT(EPOCH FROM (NOW() - started_at))::integer))
         ELSE GREATEST(duration_seconds, LEAST(3600, GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(ended_at, NOW()) - started_at))::integer)))
       END
     FROM conversation_sessions
     WHERE ${filters.join(' AND ')}
     ON CONFLICT (session_id) DO NOTHING`,
    values,
  );
}

export async function deleteAllChildProfilesForParent(parentId: number): Promise<number> {
  try {
    await preserveVoiceUsageForSessions(parentId);
    const deleted = await db
      .delete(childProfiles)
      .where(eq(childProfiles.parentId, parentId))
      .returning({ id: childProfiles.id });
    await logRetentionAction(
      parentId,
      'children_deleted',
      `Deleted ${deleted.length} child profiles after parental consent withdrawal.`,
    );
    return deleted.length;
  } catch (error) {
    handleDbError('deleteAllChildProfilesForParent', error);
  }
}

export async function createConversationSession(
  parentId: number,
  childId: number,
  retentionDays: number,
  storyRequested?: string | null,
) {
  try {
    const now = new Date();
    const staleBefore = new Date(now.getTime() - 60 * 60 * 1000);
    await db
      .update(conversationSessions)
      .set({
        status: 'abandoned',
        endedAt: now,
        durationSeconds: sql`LEAST(3600, GREATEST(${conversationSessions.durationSeconds}, EXTRACT(EPOCH FROM (${now} - ${conversationSessions.startedAt}))::integer))`,
        summaryText: 'Session closed after an unexpected service interruption.',
      })
      .where(and(
        eq(conversationSessions.parentId, parentId),
        eq(conversationSessions.status, 'active'),
        lt(conversationSessions.startedAt, staleBefore),
      ));
    await preserveVoiceUsageForSessions(parentId);

    const expiresAt = new Date(now.getTime() + retentionDays * 24 * 60 * 60 * 1000);
    const rows = await db
      .insert(conversationSessions)
      .values({
        parentId,
        childId,
        status: 'active',
        storyRequested: storyRequested ?? null,
        retentionExpiresAt: expiresAt,
      })
      .returning();
    return rows[0];
  } catch (error) {
    handleDbError('createConversationSession', error);
  }
}

export async function finalizeConversationSession(
  parentId: number,
  sessionId: number,
  data: {
    status?: string;
    durationSeconds: number;
    turnCount: number;
    summaryText: string;
    topicsExplored: string;
    positiveThemes: string;
    suggestedActivity: string;
    safeguardingFlagged?: boolean;
  },
) {
  try {
    const rows = await db
      .update(conversationSessions)
      .set({
        status: data.status ?? 'ended',
        endedAt: new Date(),
        durationSeconds: Math.max(0, Math.round(data.durationSeconds)),
        turnCount: Math.max(0, Math.round(data.turnCount)),
        summaryText: data.summaryText,
        topicsExplored: data.topicsExplored,
        positiveThemes: data.positiveThemes,
        suggestedActivity: data.suggestedActivity,
        safeguardingFlagged: data.safeguardingFlagged ?? false,
      })
      .where(and(eq(conversationSessions.id, sessionId), eq(conversationSessions.parentId, parentId)))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    handleDbError('finalizeConversationSession', error);
  }
}

export async function listSessionsForParent(parentId: number) {
  try {
    const rows = await db
      .select({
        id: conversationSessions.id,
        parentId: conversationSessions.parentId,
        childId: conversationSessions.childId,
        childNickname: childProfiles.nickname,
        status: conversationSessions.status,
        startedAt: conversationSessions.startedAt,
        endedAt: conversationSessions.endedAt,
        durationSeconds: conversationSessions.durationSeconds,
        turnCount: conversationSessions.turnCount,
        storyRequested: conversationSessions.storyRequested,
        summaryText: conversationSessions.summaryText,
        topicsExplored: conversationSessions.topicsExplored,
        positiveThemes: conversationSessions.positiveThemes,
        suggestedActivity: conversationSessions.suggestedActivity,
        safeguardingFlagged: conversationSessions.safeguardingFlagged,
        retentionExpiresAt: conversationSessions.retentionExpiresAt,
      })
      .from(conversationSessions)
      .innerJoin(childProfiles, eq(conversationSessions.childId, childProfiles.id))
      .where(eq(conversationSessions.parentId, parentId))
      .orderBy(desc(conversationSessions.startedAt))
      .limit(50);
    return rows;
  } catch (error) {
    handleDbError('listSessionsForParent', error);
  }
}

export async function deleteSingleSession(parentId: number, sessionId: number) {
  try {
    await preserveVoiceUsageForSessions(parentId, undefined, sessionId);
    const deleted = await db
      .delete(conversationSessions)
      .where(and(eq(conversationSessions.id, sessionId), eq(conversationSessions.parentId, parentId)))
      .returning();
    if (deleted.length > 0) {
      await logRetentionAction(parentId, 'session_deleted', `Deleted conversation session #${sessionId}.`);
      return true;
    }
    return false;
  } catch (error) {
    handleDbError('deleteSingleSession', error);
  }
}

export async function deleteAllSessionsForParent(parentId: number, childId?: number) {
  try {
    const condition = childId
      ? and(eq(conversationSessions.parentId, parentId), eq(conversationSessions.childId, childId))
      : eq(conversationSessions.parentId, parentId);
    await preserveVoiceUsageForSessions(parentId, childId);
    const deleted = await db.delete(conversationSessions).where(condition).returning();
    await logRetentionAction(
      parentId,
      'history_purged',
      childId
        ? `Deleted ${deleted.length} conversation summaries for child profile #${childId}.`
        : `Deleted all ${deleted.length} conversation summaries for parent account.`,
    );
    return deleted.length;
  } catch (error) {
    handleDbError('deleteAllSessionsForParent', error);
  }
}

export async function createSafeguardingEvent(
  parentId: number,
  input: {
    childId?: number | null;
    sessionId?: number | null;
    severity: string;
    category: string;
    triggerSummary: string;
    aiResponseAction: string;
    caregiverImplicated: boolean;
    escalationStatus: string;
  },
) {
  try {
    const rows = await db
      .insert(safeguardingEvents)
      .values({
        parentId,
        childId: input.childId ?? null,
        sessionId: input.sessionId ?? null,
        severity: input.severity,
        category: input.category,
        triggerSummary: input.triggerSummary,
        aiResponseAction: input.aiResponseAction,
        caregiverImplicated: input.caregiverImplicated,
        escalationStatus: input.escalationStatus,
      })
      .returning();
    return rows[0];
  } catch (error) {
    handleDbError('createSafeguardingEvent', error);
  }
}

export async function listSafeguardingEventsForParent(parentId: number) {
  try {
    const rows = await db
      .select({
        id: safeguardingEvents.id,
        childId: safeguardingEvents.childId,
        childNickname: childProfiles.nickname,
        sessionId: safeguardingEvents.sessionId,
        severity: safeguardingEvents.severity,
        category: safeguardingEvents.category,
        triggerSummary: safeguardingEvents.triggerSummary,
        aiResponseAction: safeguardingEvents.aiResponseAction,
        caregiverImplicated: safeguardingEvents.caregiverImplicated,
        escalationStatus: safeguardingEvents.escalationStatus,
        createdAt: safeguardingEvents.createdAt,
      })
      .from(safeguardingEvents)
      .leftJoin(childProfiles, eq(safeguardingEvents.childId, childProfiles.id))
      .where(and(
        eq(safeguardingEvents.parentId, parentId),
        eq(safeguardingEvents.caregiverImplicated, false),
        or(
          eq(safeguardingEvents.severity, 'low'),
          eq(safeguardingEvents.severity, 'medium'),
        ),
      ))
      .orderBy(desc(safeguardingEvents.createdAt))
      .limit(30);

    // High-risk and caregiver-implicated records are protected from the standard parent dashboard and data export.
  } catch (error) {
    handleDbError('listSafeguardingEventsForParent', error);
  }
}

export async function logRetentionAction(parentId: number, action: string, targetDescription: string) {
  try {
    await db.insert(dataRetentionLogs).values({
      parentId,
      action,
      targetDescription,
    });
  } catch (error) {
    console.error('[DB] logRetentionAction failed:', error);
  }
}

export async function listRetentionLogsForParent(parentId: number) {
  try {
    return await db
      .select()
      .from(dataRetentionLogs)
      .where(eq(dataRetentionLogs.parentId, parentId))
      .orderBy(desc(dataRetentionLogs.createdAt))
      .limit(20);
  } catch (error) {
    handleDbError('listRetentionLogsForParent', error);
  }
}
