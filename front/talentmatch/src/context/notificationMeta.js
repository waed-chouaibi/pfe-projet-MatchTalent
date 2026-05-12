// src/context/notificationMeta.js
// ─── Pure constants — no React exports so Fast Refresh is never triggered ─────

export const NOTIFICATION_META = {
  NOUVELLE_OFFRE:       { icon: '💼', color: '#6366f1', label: 'New Offer'   },
  CANDIDATURE_REPONDUE: { icon: '📋', color: '#10b981', label: 'Application' },
  MESSAGE:              { icon: '💬', color: '#3b82f6', label: 'Message'      },
  BADGE:                { icon: '🏆', color: '#f59e0b', label: 'Badge'        },
  RAPPEL:               { icon: '🔔', color: '#ef4444', label: 'Reminder'     },
  // client-side only types
  application:          { icon: '📝', color: '#10b981', label: 'Application' },
  interview:            { icon: '🎯', color: '#6366f1', label: 'Interview'    },
  job:                  { icon: '💾', color: '#3b82f6', label: 'Job'          },
  profile:              { icon: '👁️', color: '#8b5cf6', label: 'Profile'      },
  candidate:            { icon: '👤', color: '#f59e0b', label: 'Candidate'    },
  message:              { icon: '💬', color: '#3b82f6', label: 'Message'      },
  DEFAULT:              { icon: '📌', color: '#8b5cf6', label: 'Notification' },
};

/** Normalise a raw API notification into a consistent frontend shape */
export const normalise = (raw) => {
  const type = raw.notification ?? raw.type ?? 'DEFAULT';
  const meta = NOTIFICATION_META[type] ?? NOTIFICATION_META.DEFAULT;
  return {
    id:        raw.id,
    title:     raw.titre     ?? raw.title   ?? 'Notification',
    message:   raw.contenu   ?? raw.message ?? '',
    type,
    read:      raw.lu        ?? raw.read    ?? false,
    createdAt: raw.dateEnvoi ?? raw.createdAt ?? new Date().toISOString(),
    icon:      raw.icon      ?? meta.icon,
    color:     raw.color     ?? meta.color,
    link:      raw.link      ?? null,
    _local:    raw._local    ?? false,
  };
};