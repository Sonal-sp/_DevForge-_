import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flame,
  Lock,
  Save,
  Share2,
  Trophy,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { authFetch } from '../lib/firebase';
import { Button, ProgressBar, SegmentedTabs, Surface, UserAvatar } from './ui/primitives';
import type { DashboardPayload, LeaderboardEntry, RewardOutcome } from '../types/app';
import { DEVELOPER_LEVELS } from '../data/gamification';

/* ==================== ACHIEVEMENTS VIEW ==================== */

export function AchievementsView({ dashboard }: { dashboard: DashboardPayload | null }) {
  const badges = dashboard?.achievements ?? [];
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Achievements</h1>
          <p className="text-sm text-slate-600 mt-1">
            Earned automatically from verified algorithmic solves, architecture reviews, security
            audits, debugging accuracy, and sustained daily streaks.
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600">
          {unlockedCount} / {badges.length} Badges Unlocked
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {badges.map((badge) => (
          <Surface
            key={badge.id}
            className={`p-5 flex flex-col justify-between ${
              badge.unlocked ? 'border-violet-200 bg-white' : 'bg-[#F8FAFC]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{badge.category}</span>
                {badge.unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-[#6D28D9]" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div
                  className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                    badge.unlocked
                      ? 'bg-violet-50 text-[#6D28D9] border border-violet-200'
                      : 'bg-slate-200/70 text-slate-500'
                  }`}
                >
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0F172A]">{badge.name}</h2>
                  <div className="text-xs text-slate-500">{badge.requirementText}</div>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-600 leading-relaxed">{badge.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-1.5">
                <span className="text-slate-500">
                  {badge.unlocked && badge.unlockedAt
                    ? `Unlocked ${new Date(badge.unlockedAt).toLocaleDateString()}`
                    : 'Progress'}
                </span>
                <span className="font-semibold text-[#0F172A]">
                  {badge.progress} / {badge.targetCount}
                </span>
              </div>
              <ProgressBar
                value={badge.progress}
                max={badge.targetCount}
                barClassName={badge.unlocked ? 'bg-[#6D28D9]' : 'bg-[#2563EB]'}
              />
            </div>
          </Surface>
        ))}
      </div>

      {/* Developer Level Ladder Reference */}
      <Surface className="p-6">
        <h2 className="text-base font-semibold text-[#0F172A] pb-3 border-b border-slate-100">
          Developer Progression Ladder (Levels 1–10)
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {DEVELOPER_LEVELS.map((lvl) => {
            const current = (dashboard?.user.currentLevel ?? 1) >= lvl.level;
            return (
              <div
                key={lvl.level}
                className={`p-3.5 rounded-lg border text-xs ${
                  current
                    ? 'border-blue-200 bg-blue-50/40'
                    : 'border-slate-200/80 bg-[#F8FAFC]'
                }`}
              >
                <div className="font-mono text-slate-500">Level {lvl.level}</div>
                <div className="font-bold text-[#0F172A] mt-0.5">{lvl.title}</div>
                <div className="font-mono text-[11px] text-[#2563EB] mt-1">
                  {lvl.minXp.toLocaleString()} XP
                </div>
              </div>
            );
          })}
        </div>
      </Surface>
    </div>
  );
}

/* ==================== LEADERBOARD VIEW ==================== */

export function LeaderboardView({
  isAuthenticated,
  onInspectProfile,
}: {
  isAuthenticated: boolean;
  onInspectProfile: (username: string) => void;
}) {
  const [scope, setScope] = useState<'weekly' | 'monthly' | 'global' | 'friends'>('weekly');
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const load = isAuthenticated
      ? authFetch(`/api/leaderboard?scope=${scope}`)
      : fetch(`/api/public/leaderboard?scope=${scope}`);

    load
      .then((r) => r.json())
      .then((d) => setRows(Array.isArray(d.rankings) ? d.rankings : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [scope, isAuthenticated]);

  const currentUserRow = rows.find((r) => r.isCurrentUser);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Leaderboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Rankings combine verified PostgreSQL user accounts with clearly labeled demonstration
            peers so standings stay active from day one.
          </p>
        </div>

        <SegmentedTabs
          value={scope}
          onChange={setScope}
          options={[
            { value: 'weekly', label: 'Weekly' },
            { value: 'monthly', label: 'Monthly' },
            { value: 'global', label: 'Global' },
            { value: 'friends', label: 'Friends' },
          ]}
        />
      </div>

      {currentUserRow && (
        <Surface className="p-4 bg-blue-50/50 border-blue-200/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Trophy className="w-5 h-5 text-[#2563EB]" />
            <div className="text-sm text-[#0F172A]">
              Your current {scope} rank:{' '}
              <strong className="font-mono tabular-nums">#{currentUserRow.rank}</strong> ·{' '}
              <strong className="font-mono tabular-nums text-[#2563EB]">
                {currentUserRow.xp.toLocaleString()} XP
              </strong>
            </div>
          </div>
          <span className="text-xs text-slate-600">
            Level {currentUserRow.level} · {currentUserRow.rankTitle}
          </span>
        </Surface>
      )}

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs text-slate-500">
                <th className="py-3.5 px-5 font-medium w-20">Rank</th>
                <th className="py-3.5 px-5 font-medium">Engineer</th>
                <th className="py-3.5 px-5 font-medium">Developer Rank</th>
                <th className="py-3.5 px-5 font-medium text-right">Streak</th>
                <th className="py-3.5 px-5 font-medium text-right">Level</th>
                <th className="py-3.5 px-5 font-medium text-right">
                  {scope === 'global' ? 'Total XP' : `${scope[0].toUpperCase()}${scope.slice(1)} XP`}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    Loading rankings...
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr
                    key={`${row.username}-${row.rank}`}
                    onClick={() => onInspectProfile(row.username)}
                    className={`transition-colors cursor-pointer ${
                      row.isCurrentUser ? 'bg-blue-50/70 hover:bg-blue-50' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3.5 px-5 font-mono tabular-nums font-bold text-[#0F172A]">
                      #{row.rank}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <UserAvatar src={row.avatarUrl} name={row.displayName} size="sm" />
                        <div>
                          <div className="font-semibold text-[#0F172A]">
                            {row.displayName}
                            {row.isCurrentUser && (
                              <span className="ml-1.5 text-xs font-semibold text-[#2563EB]">
                                (You)
                              </span>
                            )}
                            {row.isSeededDemo && (
                              <span className="ml-1.5 text-xs font-normal text-slate-400">
                                (Demo)
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-mono text-slate-500">@{row.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600">{row.rankTitle}</td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-600">
                      {row.streak}d
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-700">
                      Lv. {row.level}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono tabular-nums font-bold text-[#2563EB]">
                      {row.xp.toLocaleString()} XP
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Surface>
    </div>
  );
}

/* ==================== DEVELOPER PROFILE & PUBLIC SHARE ==================== */

export function ProfileView({
  dashboard,
  onSaveProfile,
  onInspectPublic,
}: {
  dashboard: DashboardPayload;
  onSaveProfile: (updates: Record<string, unknown>) => Promise<void>;
  onInspectPublic: (username: string) => void;
}) {
  const { user, levelInfo, stats, readiness, achievements, recentXp } = dashboard;
  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio || '');
  const [preferredLanguage, setPreferredLanguage] = useState(user.preferredLanguage || 'TypeScript');
  const [isPublicProfile, setIsPublicProfile] = useState(user.isPublicProfile);
  const [saving, setSaving] = useState(false);

  const shareUrl = `${window.location.origin}/?u=${encodeURIComponent(user.username)}`;

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Public developer profile link copied.');
    } catch {
      toast.info(shareUrl);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        displayName,
        username,
        bio,
        preferredLanguage,
        isPublicProfile,
      });
      toast.success('Developer profile updated.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Developer Profile</h1>
          <p className="text-sm text-slate-600 mt-1">
            Customize your engineering identity and share your verified public portfolio while
            keeping your email and private account credentials protected.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onInspectPublic(user.username)}>
            <ExternalLink className="w-3.5 h-3.5" />
            Preview Public Card
          </Button>
          <Button variant="accent" size="sm" onClick={handleCopyShare}>
            <Share2 className="w-3.5 h-3.5" />
            Copy Share Link
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Surface className="lg:col-span-5 p-6 space-y-5">
          <div className="flex items-center gap-4">
            <UserAvatar src={user.avatarUrl} name={user.displayName} size="lg" />
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">{user.displayName}</h2>
              <div className="text-xs font-mono text-slate-500">@{user.username}</div>
              <div className="text-xs text-[#2563EB] font-medium mt-0.5">
                Level {levelInfo.current.level} · {levelInfo.current.title}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
            <div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#0F172A]">
                {user.totalXp.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500">Total XP</div>
            </div>
            <div>
              <div className="text-lg font-bold font-mono tabular-nums text-[#2563EB]">
                {readiness.overall}%
              </div>
              <div className="text-[11px] text-slate-500">Readiness</div>
            </div>
            <div>
              <div className="text-lg font-bold font-mono tabular-nums text-amber-700 inline-flex items-center gap-1">
                <Flame className="w-4 h-4" />
                {user.currentStreak}d
              </div>
              <div className="text-[11px] text-slate-500">Streak</div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Private Email (Never Public)</span>
              <span className="font-mono text-[#0F172A]">{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Challenges Completed</span>
              <span className="font-mono text-[#0F172A]">{stats.challengesCompleted}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Badges Unlocked</span>
              <span className="font-mono text-[#0F172A]">
                {achievements.filter((a) => a.unlocked).length} / {achievements.length}
              </span>
            </div>
          </div>

          {/* Recent XP Ledger */}
          <div className="pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-[#0F172A] mb-2">Recent XP Ledger</div>
            {recentXp.length === 0 ? (
              <p className="text-xs text-slate-500">Complete verified challenges to build your ledger.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recentXp.slice(0, 8).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between text-xs gap-2">
                    <span className="text-slate-600 truncate">{tx.description}</span>
                    <span className="font-mono tabular-nums font-semibold text-emerald-700 shrink-0">
                      +{tx.xpAmount} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Surface>

        <Surface className="lg:col-span-7 p-6">
          <h2 className="text-base font-semibold text-[#0F172A] pb-4 border-b border-slate-100">
            Profile Customization & Privacy
          </h2>
          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Public Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-10 px-3 font-mono text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Preferred Primary Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
              >
                {['TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'Go'].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Engineering Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="CS senior focused on distributed backend systems, PostgreSQL performance, and secure API architecture."
                className="w-full p-3 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2563EB] focus:bg-white"
              />
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200/80 cursor-pointer">
              <input
                type="checkbox"
                checked={isPublicProfile}
                onChange={(e) => setIsPublicProfile(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-[#2563EB]"
              />
              <div className="text-xs">
                <div className="font-semibold text-[#0F172A]">Enable Public Shareable Profile & Leaderboard Listing</div>
                <div className="text-slate-500 mt-0.5">
                  Shares your username, rank, readiness score, and badges only. Your email address is never exposed publicly.
                </div>
              </div>
            </label>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="accent" disabled={saving}>
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Surface>
      </div>
    </div>
  );
}

/* ==================== PUBLIC PROFILE MODAL ==================== */

export function PublicProfileModal({
  username,
  onClose,
}: {
  username: string;
  onClose: () => void;
}) {
  const [profile, setProfile] = useState<{
    username: string;
    displayName: string;
    avatarUrl: string;
    bio: string;
    preferredLanguage: string;
    engineeringLevel: string;
    totalXp: number;
    currentLevel: number;
    rankTitle: string;
    currentStreak: number;
    readinessScore: number;
    badges: string[];
    completedChallenges: number;
    isSeededDemo?: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setProfile(null);
    setError(null);
    fetch(`/api/public/profile/${encodeURIComponent(username)}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Profile not found');
        setProfile(d.profile);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Unable to load profile'));
  }, [username]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="text-xs font-semibold text-[#2563EB]">Public DevForge Profile</div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error ? (
          <p className="text-sm text-slate-600 py-6 text-center">{error}</p>
        ) : !profile ? (
          <p className="text-sm text-slate-500 py-6 text-center">Loading developer profile...</p>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <UserAvatar src={profile.avatarUrl} name={profile.displayName} size="lg" />
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  {profile.displayName}{' '}
                  {profile.isSeededDemo && (
                    <span className="text-xs font-normal text-slate-400">(Demo)</span>
                  )}
                </h2>
                <div className="text-xs font-mono text-slate-500">
                  @{profile.username} · {profile.preferredLanguage}
                </div>
                <div className="text-xs font-semibold text-[#6D28D9] mt-0.5">
                  Level {profile.currentLevel} · {profile.rankTitle}
                </div>
              </div>
            </div>

            {profile.bio && <p className="text-sm text-slate-600 leading-relaxed">{profile.bio}</p>}

            <div className="grid grid-cols-4 gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-center">
              <div>
                <div className="text-base font-bold font-mono tabular-nums text-[#2563EB]">
                  {profile.readinessScore}%
                </div>
                <div className="text-[11px] text-slate-500">Readiness</div>
              </div>
              <div>
                <div className="text-base font-bold font-mono tabular-nums text-[#0F172A]">
                  {profile.totalXp.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-500">Total XP</div>
              </div>
              <div>
                <div className="text-base font-bold font-mono tabular-nums text-[#0F172A]">
                  {profile.completedChallenges}
                </div>
                <div className="text-[11px] text-slate-500">Completed</div>
              </div>
              <div>
                <div className="text-base font-bold font-mono tabular-nums text-amber-700">
                  {profile.currentStreak}d
                </div>
                <div className="text-[11px] text-slate-500">Streak</div>
              </div>
            </div>

            {profile.badges.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-[#0F172A] mb-1.5">Verified Badges</div>
                <div className="text-xs text-slate-600">{profile.badges.join(' · ')}</div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard
                    .writeText(`${window.location.origin}/?u=${encodeURIComponent(profile.username)}`)
                    .then(() => toast.success('Profile URL copied.'))
                    .catch(() => {});
                }}
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Link
              </Button>
              <Button variant="primary" size="sm" onClick={onClose}>
                Done
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ==================== LEVEL-UP CELEBRATION MODAL ==================== */

export function LevelUpModal({
  reward,
  onClose,
}: {
  reward: RewardOutcome;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-7 text-center space-y-4">
        <div className="h-14 w-14 rounded-2xl bg-violet-50 border border-violet-200 text-[#6D28D9] flex items-center justify-center mx-auto">
          <Trophy className="w-7 h-7" />
        </div>
        <div>
          <div className="text-xs font-semibold text-[#6D28D9]">Developer Rank Promotion</div>
          <h2 className="text-2xl font-extrabold text-[#0F172A] mt-1">
            Level {reward.newLevel} — {reward.newLevelTitle}
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            You earned <strong className="font-mono text-[#2563EB]">+{reward.xpAwarded} XP</strong>{' '}
            and advanced to a new engineering rank ({reward.totalXp.toLocaleString()} total XP).
          </p>
        </div>
        <Button variant="accent" className="w-full" onClick={onClose}>
          Continue Engineering
        </Button>
      </div>
    </div>
  );
}
