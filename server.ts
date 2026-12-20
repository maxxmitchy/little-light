import 'dotenv/config';
import http from 'http';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { WebSocketServer } from 'ws';
import { z } from 'zod';
import {
  createChildProfile,
  createAccountDeletionRequest,
  cancelAccountDeletionRequest,
  completeAccountDeletionRequest,
  createSafeguardingEvent,
  exportParentData,
  deleteAllSessionsForParent,
  deleteChildProfile,
  deleteAllChildProfilesForParent,
  deleteSingleSession,
  getLatestConsent,
  getOrCreateParent,
  getOwnedChild,
  listChildrenForParent,
  listRetentionLogsForParent,
  listSafeguardingEventsForParent,
  logRetentionAction,
  listSessionsForParent,
  recordParentalConsent,
  updateChildProfile,
  updateParentSettings,
  verifyParentPin,
  withdrawLatestConsent,
} from './src/db/repository.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { conversationAIService } from './src/server/aiService.ts';
import { evaluateUtteranceSafeguarding } from './src/server/safeguarding.ts';
import { voiceProviderAdapter } from './src/server/voiceAdapter.ts';
import { checkDatabase, closeDatabasePool } from './src/db/index.ts';
import { consumeRateLimit } from './src/server/rateLimiter.ts';
import {
  BIBLICAL_STORIES,
  CHARACTER_MODULES,
  LANGUAGE_OPTIONS,
  SAFEGUARDING_POLICY_PRINCIPLES,
  VISUAL_CARDS,
  VOICE_OPTIONS,
} from './src/shared/curriculum.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Shared PostgreSQL-backed rate limiting works across Cloud Run instances.
function rateLimit(maxPerMinute: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const identity = `${req.ip || req.socket.remoteAddress || 'unknown'}:${req.method}:${req.path}`;
    void consumeRateLimit(identity, maxPerMinute)
      .then((allowed) => {
        if (!allowed) {
          res.status(429).json({ error: 'Too many requests. Please pause a moment and try again.' });
          return;
        }
        next();
      })
      .catch((error) => {
        console.error('[RateLimit] Shared rate-limit check failed:', error);
        res.status(503).json({ error: 'This service is temporarily unavailable. Please try again shortly.' });
      });
  };
}

const consentSchema = z.object({
  parentFullName: z.string().trim().min(2).max(120),
  acceptedAudioProcessing: z.literal(true),
  acceptedSafeguardingPolicy: z.literal(true),
  acceptedNoRawAudioStorage: z.literal(true),
  acceptedAgeVerification: z.literal(true),
  acceptedProactiveEngagement: z.boolean().default(false),
});

const childSchema = z.object({
  nickname: z.string().trim().min(1).max(40),
  age: z.number().int().min(2).max(6),
  preferredLanguage: z.string().trim().min(2).max(16).default('en-GB'),
  voiceName: z.string().trim().min(2).max(40).default('Zephyr'),
  maxSessionMinutes: z.number().int().min(3).max(45).default(15),
  allowedStartHour: z.number().int().min(0).max(23).default(7),
  allowedEndHour: z.number().int().min(0).max(23).default(20),
  learningFocus: z.string().max(400).default('kindness,honesty,gratitude'),
  parentApprovedMemory: z.string().max(300).default(''),
  enableProactiveNudges: z.boolean().default(true),
  enableVisualCards: z.boolean().default(true),
  enableSchoolCheckIns: z.boolean().default(true),
  enableSundayChurch: z.boolean().default(true),
  currentSchoolTopics: z.string().max(300).default(''),
  avatarAccent: z.enum(['amber', 'sky', 'sage', 'ochre']).default('amber'),
});

const parentSettingsSchema = z.object({
  displayName: z.string().trim().max(80).optional(),
  timezone: z.string().trim().min(1).max(64).refine((value) => {
    try { new Intl.DateTimeFormat('en-US', { timeZone: value }).format(); return true; }
    catch { return false; }
  }, 'Please provide a valid IANA timezone.').optional(),
  dataRetentionDays: z.number().int().min(1).max(365).optional(),
  storeLongTermMemory: z.boolean().optional(),
  pushNotificationsEnabled: z.boolean().optional(),
  parentPin: z
    .string()
    .regex(/^\d{4}$/)
    .optional(),
});

async function startServer() {
  if (isProduction) {
    throw new Error('Little Light production startup is blocked until a child-permitted AI provider and its required data-retention approvals are configured. Gemini is development-only for synthetic test data.');
  }
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', isProduction ? 1 : false);
  app.use(express.json({ limit: '64kb' }));

  // Baseline browser security headers; microphone access remains same-origin only.
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
    res.setHeader('Content-Security-Policy-Report-Only', "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' https://apis.google.com https://www.gstatic.com; connect-src 'self' https://*.googleapis.com https://securetoken.googleapis.com wss:; media-src 'self' blob:");
    if (isProduction) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Public health check & static curriculum/library API (for PWA and future native apps)
  // Liveness only: confirms the HTTP process is responsive.
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'little-light-api' });
  });

  // Readiness: verifies the database dependency before traffic is considered ready.
  app.get('/api/ready', async (_req, res) => {
    try {
      await checkDatabase();
      res.json({ status: 'ready', dependencies: { database: 'ok' } });
    } catch (error) {
      console.error('[Health] Database readiness check failed:', error);
      res.status(503).json({ status: 'not_ready', dependencies: { database: 'unavailable' } });
    }
  });

  app.get('/api/library', (_req, res) => {
    res.json({
      stories: BIBLICAL_STORIES,
      modules: CHARACTER_MODULES,
      voices: VOICE_OPTIONS,
      languages: LANGUAGE_OPTIONS,
      visualCards: VISUAL_CARDS,
      safeguardingPolicy: SAFEGUARDING_POLICY_PRINCIPLES,
    });
  });

  // Authenticated Parent Bootstrap
  app.get('/api/bootstrap', rateLimit(30), requireAuth, async (req: AuthRequest, res) => {
    try {
      const parent = await getOrCreateParent(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name ?? '',
      );
      const [consent, children, sessions, safeguardingEvents, retentionLogs] = await Promise.all([
        getLatestConsent(parent.id),
        listChildrenForParent(parent.id),
        listSessionsForParent(parent.id),
        listSafeguardingEventsForParent(parent.id),
        listRetentionLogsForParent(parent.id),
      ]);

      const totalSeconds = sessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
      const themeCounts = new Map<string, number>();
      const recentTopicsSet = new Set<string>();
      const suggestedActivities: Array<{ childNickname: string; activity: string; date: string }> = [];

      for (const s of sessions) {
        if (s.positiveThemes) {
          for (const theme of s.positiveThemes.split(',').map((t) => t.trim()).filter(Boolean)) {
            themeCounts.set(theme, (themeCounts.get(theme) || 0) + 1);
          }
        }
        if (s.topicsExplored) {
          for (const topic of s.topicsExplored.split(',').map((t) => t.trim()).filter(Boolean)) {
            if (recentTopicsSet.size < 8) recentTopicsSet.add(topic);
          }
        }
        if (s.suggestedActivity && suggestedActivities.length < 4) {
          suggestedActivities.push({
            childNickname: s.childNickname || 'Your child',
            activity: s.suggestedActivity,
            date: s.startedAt.toISOString(),
          });
        }
      }

      const topThemes = [...themeCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([theme]) => theme);

      res.json({
        parent: {
          id: parent.id,
          uid: parent.uid,
          email: parent.email,
          displayName: parent.displayName,
          timezone: parent.timezone,
          hasParentPin: Boolean(parent.parentPinHash),
          dataRetentionDays: parent.dataRetentionDays,
          storeLongTermMemory: parent.storeLongTermMemory,
          pushNotificationsEnabled: parent.pushNotificationsEnabled,
          createdAt: parent.createdAt,
        },
        consent,
        children,
        sessions,
        safeguardingEvents,
        retentionLogs,
        overview: {
          totalSessions: sessions.length,
          totalMinutes: Math.round(totalSeconds / 60),
          topThemes,
          recentTopics: [...recentTopicsSet],
          suggestedActivities,
        },
      });
    } catch (error) {
      console.error('[API] /api/bootstrap error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to load your family account.',
      });
    }
  });

  // Verifiable Parental Consent
  app.post('/api/consent', rateLimit(5), requireAuth, async (req: AuthRequest, res) => {
    const parsed = consentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'All parental consent confirmations and your full name are required.' });
      return;
    }
    if (req.user!.email_verified !== true) {
      res.status(403).json({ error: 'Please verify your account email before recording parental consent.' });
      return;
    }
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const record = await recordParentalConsent(parent.id, parsed.data);
      res.status(201).json({ consent: record });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to save consent record.',
      });
    }
  });

  app.get('/api/parent/export', rateLimit(3), requireAuth, async (req: AuthRequest, res) => {
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const data = await exportParentData(parent.id);
      const date = new Date().toISOString().slice(0, 10);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="little-light-data-${date}.json"`);
      res.json(data);
    } catch (error) {
      console.error('[API] Parent data export failed:', error);
      res.status(500).json({ error: 'Unable to export family data right now.' });
    }
  });

  app.post('/api/parent/delete-account', rateLimit(2), requireAuth, async (req: AuthRequest, res) => {
    const authAgeSeconds = Math.floor(Date.now() / 1000) - Number(req.user!.auth_time || 0);
    if (req.user!.email_verified !== true || authAgeSeconds < 0 || authAgeSeconds > 300) {
      res.status(401).json({
        code: 'REAUTH_REQUIRED',
        error: 'Please verify your email and sign in again within the last five minutes before deleting your account.',
      });
      return;
    }

    try {
      const uid = req.user!.uid;
      const parent = await getOrCreateParent(uid, req.user!.email ?? '', req.user!.name ?? '');
      await createAccountDeletionRequest(parent.id, uid);

      try {
        await adminAuth.deleteUser(uid);
      } catch (error) {
        const code = (error as { code?: string })?.code;
        if (code !== 'auth/user-not-found') {
          await cancelAccountDeletionRequest(uid);
          throw error;
        }
      }

      try {
        const deleted = await completeAccountDeletionRequest(uid);
        if (!deleted) {
          res.status(202).json({ deletionPending: true, message: 'Your account deletion has been queued for completion.' });
          return;
        }
        res.json({ deleted: true });
      } catch (error) {
        console.error('[API] Account data deletion queued for retry:', error);
        res.status(202).json({ deletionPending: true, message: 'Your account deletion has been queued for secure completion.' });
      }
    } catch (error) {
      console.error('[API] Parent account deletion failed:', error);
      res.status(500).json({ error: 'Unable to complete account deletion right now.' });
    }
  });

  // Consent withdrawal is auditable, blocks new sessions, and purges conversation summaries.
  app.post('/api/consent/withdraw', rateLimit(5), requireAuth, async (req: AuthRequest, res) => {
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const withdrawn = await withdrawLatestConsent(parent.id);
      if (!withdrawn) {
        res.status(409).json({ error: 'There is no active parental consent to withdraw.' });
        return;
      }
      await logRetentionAction(parent.id, 'consent_withdrawn', 'Parental consent withdrawn; child sessions blocked.');
      const deletedSummaries = await deleteAllSessionsForParent(parent.id);
      const deletedChildProfiles = await deleteAllChildProfilesForParent(parent.id);
      res.json({ withdrawn: true, deletedSummaries, deletedChildProfiles });
    } catch (error) {
      console.error('[API] Consent withdrawal failed:', error);
      res.status(500).json({ error: 'Unable to complete consent withdrawal right now.' });
    }
  });

  // Parent Account & Privacy Settings
  app.patch('/api/parent/settings', rateLimit(30), requireAuth, async (req: AuthRequest, res) => {
    const parsed = parentSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings values provided.' });
      return;
    }
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const updated = await updateParentSettings(parent.id, parsed.data);
      res.json({
        parent: {
          id: updated.id,
          uid: updated.uid,
          email: updated.email,
          displayName: updated.displayName,
          timezone: updated.timezone,
          hasParentPin: Boolean(updated.parentPinHash),
          dataRetentionDays: updated.dataRetentionDays,
          storeLongTermMemory: updated.storeLongTermMemory,
          pushNotificationsEnabled: updated.pushNotificationsEnabled,
          createdAt: updated.createdAt,
        },
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to update settings.',
      });
    }
  });

  // Verify Parent Gate PIN (for exiting Child Mode safely)
  app.post('/api/parent/verify-pin', rateLimit(5), requireAuth, async (req: AuthRequest, res) => {
    const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const valid = await verifyParentPin(parent.id, pin);
      res.json({ valid });
    } catch (error) {
      res.status(500).json({ error: 'Unable to verify PIN.' });
    }
  });

  // Child Profiles CRUD
  app.post('/api/children', rateLimit(20), requireAuth, async (req: AuthRequest, res) => {
    const parsed = childSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid nickname and age between 2 and 6.' });
      return;
    }
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const child = await createChildProfile(parent.id, parsed.data);
      res.status(201).json({ child });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to create child profile.',
      });
    }
  });

  app.patch('/api/children/:id', rateLimit(30), requireAuth, async (req: AuthRequest, res) => {
    const childId = Number(req.params.id);
    if (!Number.isInteger(childId) || childId <= 0) {
      res.status(400).json({ error: 'Invalid child profile ID.' });
      return;
    }
    const parsed = childSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid child profile update fields.' });
      return;
    }
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const updated = await updateChildProfile(parent.id, childId, parsed.data);
      if (!updated) {
        res.status(404).json({ error: 'Child profile not found.' });
        return;
      }
      res.json({ child: updated });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to update child profile.',
      });
    }
  });

  app.delete('/api/children/:id', rateLimit(15), requireAuth, async (req: AuthRequest, res) => {
    const childId = Number(req.params.id);
    if (!Number.isInteger(childId) || childId <= 0) {
      res.status(400).json({ error: 'Invalid child profile ID.' });
      return;
    }
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const removed = await deleteChildProfile(parent.id, childId);
      if (!removed) {
        res.status(404).json({ error: 'Child profile not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to delete child profile.',
      });
    }
  });

  // Conversation Session Deletion & Retention Controls
  app.delete('/api/sessions/:id', rateLimit(30), requireAuth, async (req: AuthRequest, res) => {
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: 'Invalid session ID.' });
      return;
    }
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const deleted = await deleteSingleSession(parent.id, sessionId);
      if (!deleted) {
        res.status(404).json({ error: 'Conversation session not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to delete session.',
      });
    }
  });

  app.post('/api/sessions/purge', rateLimit(10), requireAuth, async (req: AuthRequest, res) => {
    const childId = req.body?.childId ? Number(req.body.childId) : undefined;
    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      if (childId !== undefined) {
        const owned = await getOwnedChild(parent.id, childId);
        if (!owned) {
          res.status(404).json({ error: 'Child profile not found.' });
          return;
        }
      }
      const deletedCount = await deleteAllSessionsForParent(parent.id, childId);
      res.json({ deletedCount });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to purge history.',
      });
    }
  });

  // Live Voice Preview (Gemini 3.8 Flash Lite TTS)
  app.post('/api/voices/preview', rateLimit(15), requireAuth, async (req: AuthRequest, res) => {
    const voiceName = typeof req.body?.voiceName === 'string' ? req.body.voiceName : 'Zephyr';
    try {
      const audioBase64 = await conversationAIService.generateVoiceSample(voiceName);
      res.json({ audioBase64, mimeType: 'audio/wav' });
    } catch (error) {
      console.error('[API] /api/voices/preview error:', error);
      res.status(500).json({ error: 'Unable to generate voice sample right now.' });
    }
  });

  // Independent Safeguarding Verification Endpoint (Parent Dashboard test tool)
  app.post('/api/safeguarding/test', rateLimit(20), requireAuth, async (req: AuthRequest, res) => {
    const utterance = typeof req.body?.utterance === 'string' ? req.body.utterance.trim() : '';
    const age = Number(req.body?.age) || 4;
    const logEvent = Boolean(req.body?.logEvent);

    if (!utterance || utterance.length > 500) {
      res.status(400).json({ error: 'Please provide a short test phrase (under 500 characters).' });
      return;
    }

    try {
      const parent = await getOrCreateParent(req.user!.uid, req.user!.email ?? '', req.user!.name ?? '');
      const result = await evaluateUtteranceSafeguarding(utterance, Math.min(6, Math.max(2, age)));

      if (logEvent && result.flagged) {
        await createSafeguardingEvent(parent.id, {
          childId: null,
          sessionId: null,
          severity: result.severity,
          category: `test_${result.category}`,
          triggerSummary: result.caregiverImplicated
            ? 'Safeguarding test (caregiver-implicated workflow verified).'
            : `Safeguarding verification test (${result.category.replace(/_/g, ' ')}).`,
          aiResponseAction: result.recommendedSpokenResponse,
          caregiverImplicated: result.caregiverImplicated,
          escalationStatus: result.caregiverImplicated || result.severity === 'high' || result.severity === 'critical' ? 'protected_review_required' : 'reviewed',
        });
      }

      res.json({ evaluation: result });
    } catch (error) {
      console.error('[API] /api/safeguarding/test error:', error);
      res.status(500).json({ error: 'Unable to run safeguarding verification right now.' });
    }
  });

  const server = http.createServer(app);

  // Restrict browser WebSocket upgrades to known application origins and bounded connections.
  const configuredOrigins = [process.env.ALLOWED_ORIGINS || '', process.env.APP_URL || '']
    .join(',')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => {
      try {
        return new URL(value).origin;
      } catch {
        return '';
      }
    })
    .filter(Boolean);
  if (!isProduction) {
    configuredOrigins.push('http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000', 'http://127.0.0.1:3000');
  }
  const allowedOrigins = new Set(configuredOrigins);
  const configuredMaxWebSocketConnections = Number(process.env.MAX_WEBSOCKET_CONNECTIONS || 100);
  const maxWebSocketConnections = Number.isInteger(configuredMaxWebSocketConnections) && configuredMaxWebSocketConnections > 0
    ? Math.min(500, configuredMaxWebSocketConnections)
    : 100;
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 256 * 1024,
    perMessageDeflate: false,
  });
  server.on('upgrade', (req, socket, head) => {
    let pathname = '';
    try {
      pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
    } catch {
      socket.destroy();
      return;
    }
    const origin = req.headers.origin;
    const hostHeader = req.headers.host;
    const isSameHostOrigin =
      typeof origin === 'string' &&
      typeof hostHeader === 'string' &&
      (origin === `https://${hostHeader}` || (!isProduction && origin === `http://${hostHeader}`));
    const originAllowed = typeof origin === 'string' && (allowedOrigins.has(origin) || isSameHostOrigin);
    if (
      pathname !== '/ws/live' ||
      (!originAllowed && (isProduction || Boolean(origin))) ||
      wss.clients.size >= maxWebSocketConnections
    ) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }

    const forwardedFor = req.headers['x-forwarded-for'];
    const forwardedIp = typeof forwardedFor === 'string'
      ? forwardedFor.split(',').pop()?.trim()
      : undefined;
    const remoteIp = isProduction ? forwardedIp || req.socket.remoteAddress || 'unknown' : req.socket.remoteAddress || 'unknown';
    void consumeRateLimit(`${remoteIp}:ws-upgrade`, 30)
      .then((allowed) => {
        if (!allowed) {
          socket.write('HTTP/1.1 429 Too Many Requests\r\nRetry-After: 60\r\nConnection: close\r\n\r\n');
          socket.destroy();
          return;
        }
        if (socket.destroyed) return;
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req);
        });
      })
      .catch((error) => {
        console.error('[WebSocket] Upgrade rate-limit check failed:', error);
        socket.write('HTTP/1.1 503 Service Unavailable\r\nRetry-After: 10\r\nConnection: close\r\n\r\n');
        socket.destroy();
      });
  });

  wss.on('connection', (ws, req) => {
    voiceProviderAdapter.handleClientConnection(ws, req);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Little Light server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`[Server] ${signal} received; shutting down gracefully.`);
    for (const client of wss.clients) {
      client.close(1001, 'Server is shutting down.');
    }
    server.close(() => {
      void closeDatabasePool().catch((error) => {
        console.error('[Server] PostgreSQL pool shutdown failed:', error);
        process.exitCode = 1;
      });
    });
    setTimeout(() => {
      console.error('[Server] Graceful shutdown timed out.');
      process.exit(1);
    }, 10_000).unref();
  };
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
