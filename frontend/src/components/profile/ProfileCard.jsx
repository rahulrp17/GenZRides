import React from 'react';
import { motion as Motion } from 'framer-motion';
import { Camera, Loader2, Mail, Phone, Pencil } from 'lucide-react';

/**
 * Accent keys are kept for backward compatibility with the three dashboards,
 * but the editorial system has exactly one accent: wine. The role badge and
 * avatar tint differ only in weight, never in hue.
 */
const ACCENTS = {
  emerald: {
    avatarBg: 'bg-ed-parchment',
    avatarText: 'text-ed-wine',
    badge: 'border-ed-rule bg-ed-parchment text-ed-ink',
  },
  green: {
    avatarBg: 'bg-ed-parchment',
    avatarText: 'text-ed-wine',
    badge: 'border-ed-rule bg-ed-parchment text-ed-ink',
  },
  violet: {
    avatarBg: 'bg-ed-parchment',
    avatarText: 'text-ed-wine',
    badge: 'border-ed-rule bg-ed-parchment text-ed-ink',
  },
};

/**
 * Editorial profile card shared by Customer / Driver / Admin.
 * All displayed values come from backend data passed in as props —
 * nothing here is mocked. Optional sections hide when data is absent.
 */
const ProfileCard = ({
  name,
  email,
  phone,
  avatarSrc,
  roleLabel,
  badges = [],
  stats = [],
  onEdit,
  editLabel = 'Update Profile',
  onAvatarChange,
  uploading = false,
  accent = 'emerald',
}) => {
  const a = ACCENTS[accent] || ACCENTS.emerald;

  return (
    <Motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-ed-canvas border border-ed-rule border-l-[3px] border-l-ed-wine px-6 py-6 sm:px-8 sm:py-7"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="relative shrink-0 mx-auto sm:mx-0">
          <div className={`w-24 h-24 overflow-hidden ${a.avatarBg} flex items-center justify-center`}>
            {avatarSrc ? (
              <img src={avatarSrc} alt={name || 'Profile'} className="w-full h-full object-cover" />
            ) : (
              <span className={`font-display text-4xl ${a.avatarText}`}>
                {name?.charAt(0)?.toUpperCase() || '?'}
              </span>
            )}
          </div>
          {onAvatarChange && (
            <label
              className={`absolute -bottom-1 -right-1 p-2 bg-ed-wine text-ed-canvas transition ${
                uploading ? 'opacity-60 cursor-wait' : 'cursor-pointer hover:bg-ed-ink'
              }`}
              title="Change profile photo"
            >
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  if (e.target.files?.[0]) onAvatarChange(e.target.files[0]);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>

        <div className="flex-1 min-w-0 text-center sm:text-left">
          <h2 className="font-display text-2xl sm:text-[28px] leading-tight text-ed-ink truncate">{name || '—'}</h2>
          <div className="mt-2 space-y-1">
            {email && (
              <p className="flex items-center justify-center sm:justify-start gap-2 text-sm text-ed-ink-soft truncate">
                <Mail size={13} className="shrink-0 text-ed-rule" />
                <span className="truncate">{email}</span>
              </p>
            )}
            {phone && (
              <p className="flex items-center justify-center sm:justify-start gap-2 text-sm text-ed-ink-soft">
                <Phone size={13} className="shrink-0 text-ed-rule" />
                <span className="tabular-nums">{phone}</span>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
            {roleLabel && (
              <span className={`inline-flex px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] border ${a.badge}`}>
                {roleLabel}
              </span>
            )}
            {badges.map((b) => (
              <span
                key={b.label}
                className={`inline-flex px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] border ${
                  b.className || 'border-ed-rule bg-ed-parchment text-ed-ink'
                }`}
              >
                {b.label}
              </span>
            ))}
          </div>
        </div>

        {onEdit && (
          <button
            onClick={onEdit}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-ed-wine text-ed-canvas text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-ed-ink active:scale-[0.99]"
          >
            <Pencil size={14} /> {editLabel}
          </button>
        )}
      </div>

      {stats.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-ed-rule mt-6">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`px-3 py-4 text-center min-w-0 ${
                i > 0 ? 'sm:border-l border-ed-rule' : ''
              }`}
            >
              <p className="font-display text-lg sm:text-xl text-ed-ink truncate tabular-nums">{s.value}</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-ed-ink-soft/70 mt-1 truncate">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </Motion.div>
  );
};

export default ProfileCard;
