import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  Award,
  Brain,
  Bug,
  Code2,
  Compass,
  Cpu,
  Flame,
  GitBranch,
  LayoutDashboard,
  Layers,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Shield,
  Swords,
  Target,
  Trophy,
  User as UserIcon,
  X,
} from 'lucide-react';
import { MotionConfig, motion } from 'motion/react';
import { Toaster, toast } from 'sonner';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase';
import { LandingPage } from './components/LandingPage';
import { FloatingProblemSolvingTutor } from './components/ProblemSolvingTutorChat';
import { DashboardView } from './components/DashboardView';
import { OnboardingModal } from './components/OnboardingModal';
import { DsaArenaView } from './components/DsaArenaView';
import { ProblemSolvingView } from './components/ProblemSolvingView';
import { CsFundamentalsView } from './components/CsFundamentalsView';
import { DebuggingArenaView } from './components/DebuggingArenaView';
import { RoadmapView } from './components/RoadmapView';
import { SystemDesignStudioView } from './components/SystemDesignStudioView';
import { SecurityLabView } from './components/SecurityLabView';
import { SkillTreeView } from './components/SkillTreeView';
import { MockInterviewerView } from './components/MockInterviewerView';
import { BossBattlesView } from './components/BossBattlesView';
import { ReadinessView } from './components/ReadinessView';
import {
  AchievementsView,
  LeaderboardView,
  LevelUpModal,
  ProfileView,
  PublicProfileModal,
} from './components/CommunityAndProfileViews';
import { Button, UserAvatar } from './components/ui/primitives';
import type { AppRoute, DashboardPayload, LeaderboardEntry, RewardOutcome } from './types/app';

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ route: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    label: 'Overview',
    items: [
      { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { route: 'roadmap', label: 'Learning Roadmap', icon: Compass },
      { route: 'skill-tree', label: 'Skill Tree', icon: GitBranch },
      { route: 'readiness', label: 'Readiness Score', icon: Target },
    ],
  },
  {
    label: 'Practice Arenas',
    items: [
      { route: 'dsa', label: 'DSA Arena', icon: Code2 },
      { route: 'system-design', label: 'System Design', icon: Layers },
      { route: 'security', label: 'Security Lab', icon: Shield },
      { route: 'problem-solving', label: 'Problem Solving', icon: Brain },
      { route: 'cs-fundamentals', label: 'CS Fundamentals', icon: Cpu },
      { route: 'debugging', label: 'Debugging Arena', icon: Bug },
    ],
  },
  {
    label: 'Mastery & Social',
    items: [
      { route: 'interviewer', label: 'AI Interviewer', icon: MessageSquare },
      { route: 'boss-battles', label: 'Boss Battles', icon: Swords },
      { route: 'achievements', label: 'Achievements', icon: Award },
      { route: 'leaderboard', label: 'Leaderboard', icon: Trophy },
      { route: 'profile', label: 'Profile', icon: UserIcon },
    ],
  },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  landing: 'Home',
  dashboard: 'Engineering Dashboard',
  roadmap: 'Learning Roadmap',
  dsa: 'DSA Arena',
  'system-design': 'System Design Studio',
  security: 'Security Lab',
  'problem-solving': 'Problem Solving Arena',
  'cs-fundamentals': 'CS Fundamentals',
  debugging: 'Debugging Arena',
  'skill-tree': 'Skill Tree',
  'boss-battles': 'Boss Battles',
  interviewer: 'AI Mock Interviewer',
  readiness: 'Engineering Readiness',
  achievements: 'Achievements',
  leaderboard: 'Leaderboard',
  profile: 'Developer Profile',
};

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [route, setRoute] = useState<AppRoute>('landing');
  const [targetChallengeId, setTargetChallengeId] = useState<string | undefined>(undefined);
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [levelUpReward, setLevelUpReward] = useState<RewardOutcome | null>(null);
  const [publicProfileUsername, setPublicProfileUsername] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('u');
  });

  const loadDashboard = useCallback(async () => {
    if (!auth?.currentUser) return;
    setDashboardLoading(true);
    try {
      const [dashRes, lbRes] = await Promise.all([
        authFetch('/api/me/dashboard'),
        authFetch('/api/leaderboard?scope=weekly'),
      ]);
      if (dashRes.ok) {
        const dashData = (await dashRes.json()) as DashboardPayload;
        setDashboard(dashData);
        if (!dashData.user.onboardingCompleted) {
          setShowOnboarding(true);
        }
      }
      if (lbRes.ok) {
        const lbData = await lbRes.json();
        setLeaderboard(Array.isArray(lbData.rankings) ? lbData.rankings : []);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
      toast.error('Failed to sync your engineering dashboard.');
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        loadDashboard();
      } else {
        setDashboard(null);
      }
    });
    return () => unsub();
  }, [loadDashboard]);

  const handleSignIn = async (destination?: AppRoute) => {
    try {
      await signInWithGoogle();
      toast.success('Signed in to DevForge.');
      setRoute(destination || 'dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (msg.includes('not configured')) {
        toast.error(msg);
      } else if (!msg.includes('popup-closed-by-user')) {
        toast.error('Unable to sign in with Google. Please allow popups and try again.');
      }
    }
  };

  const handleSignOut = async () => {
    await logOut();
    setDashboard(null);
    setRoute('landing');
    toast.success('Signed out cleanly.');
  };

  const handleNavigate = (nextRoute: AppRoute, challengeId?: string) => {
    setTargetChallengeId(challengeId);
    setRoute(nextRoute);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReward = (reward: RewardOutcome | null) => {
    if (!reward) return;
    if (reward.xpAwarded > 0) {
      toast.success(`Verified! +${reward.xpAwarded} XP earned`, {
        description: `Total XP: ${reward.totalXp.toLocaleString()} · Streak: ${reward.streak}d`,
      });
    } else if (reward.duplicateBlocked) {
      toast.info('Solution verified! (XP already claimed for this challenge.)');
    }
    if (reward.completedQuestTitles?.length) {
      reward.completedQuestTitles.forEach((q) => {
        toast.success(`Daily Quest Completed: ${q}`);
      });
    }
    if (reward.unlockedBadges?.length) {
      reward.unlockedBadges.forEach((b) => {
        toast.success(`Achievement Unlocked: ${b.name}`, { description: b.description });
      });
    }
    if (reward.leveledUp) {
      setLevelUpReward(reward);
    }
  };

  const handleProfileSave = async (updates: Record<string, unknown>) => {
    const res = await authFetch('/api/me/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || 'Could not save profile.');
      throw new Error(d.error || 'Profile update failed');
    }
    const updated = (await res.json()) as DashboardPayload;
    setDashboard(updated);
  };

  const isAuthenticated = Boolean(firebaseUser);

  if (route === 'landing') {
    return (
      <MotionConfig reducedMotion="user">
        <Toaster position="bottom-right" richColors />
        <LandingPage
          isAuthenticated={isAuthenticated}
          onStartJourney={() => {
            if (isAuthenticated) handleNavigate('dashboard');
            else handleSignIn('dashboard');
          }}
          onExploreChallenges={(r) => handleNavigate(r || 'dsa')}
        />
        {publicProfileUsername && (
          <PublicProfileModal
            username={publicProfileUsername}
            onClose={() => setPublicProfileUsername(null)}
          />
        )}
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      <Toaster position="bottom-right" richColors />

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-slate-200/90 shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200/80 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavigate('landing')}
            className="text-lg font-bold tracking-tight text-[#0F172A] cursor-pointer"
          >
            DevForge
          </button>
          {dashboard && (
            <span className="text-xs font-mono tabular-nums font-semibold text-[#2563EB]">
              Lv.{dashboard.user.currentLevel}
            </span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1.5 text-[11px] font-medium text-slate-400">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleNavigate(item.route)}
                      className={`w-full px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#0F172A] text-white'
                          : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200/80">
          {isAuthenticated && dashboard ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
              >
                <UserAvatar
                  src={dashboard.user.avatarUrl}
                  name={dashboard.user.displayName}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0F172A] truncate">
                    {dashboard.user.displayName}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500">
                    {dashboard.user.totalXp.toLocaleString()} XP
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign out"
                className="p-2 text-slate-400 hover:text-[#0F172A] rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Button variant="accent" size="sm" className="w-full" onClick={() => handleSignIn(route)}>
              <LogIn className="w-4 h-4" />
              Sign In with Google
            </Button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#0F172A]/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-[#0F172A]">DevForge</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <div className="px-3 mb-1 text-[11px] font-medium text-slate-400">
                    {group.label}
                  </div>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = route === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => handleNavigate(item.route)}
                        className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2.5 ${
                          active ? 'bg-[#0F172A] text-white' : 'text-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-[#0F172A]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="hover:text-[#0F172A] cursor-pointer"
              >
                DevForge
              </button>
              <span className="mx-2 text-slate-300">/</span>
              <span className="font-semibold text-[#0F172A]">{ROUTE_TITLES[route]}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {isAuthenticated && dashboard ? (
              <>
                <div className="hidden sm:flex items-center gap-3 text-xs font-mono tabular-nums text-slate-600">
                  <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                    <Flame className="w-3.5 h-3.5" />
                    {dashboard.user.currentStreak}d
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="font-semibold text-[#0F172A]">
                    {dashboard.user.totalXp.toLocaleString()} XP
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleNavigate('interviewer')}>
                  Mock Interview
                </Button>
              </>
            ) : (
              <Button variant="accent" size="sm" onClick={() => handleSignIn(route)}>
                Sign In to Save Progress
              </Button>
            )}
          </div>
        </header>

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 lg:px-8 py-6 lg:py-8">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
          {route === 'dashboard' && (
            !authReady || dashboardLoading ? (
              <div className="py-20 text-center text-sm text-slate-500">
                Loading your engineering workspace...
              </div>
            ) : !isAuthenticated || !dashboard ? (
              <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 my-10">
                <h1 className="text-xl font-bold text-[#0F172A]">Sign in to access your Dashboard</h1>
                <p className="text-sm text-slate-600">
                  Authenticate with Google to persist XP transactions, streaks, code submissions,
                  architecture diagrams, and AI interview scorecards in PostgreSQL.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <Button variant="accent" onClick={() => handleSignIn('dashboard')}>
                    Sign In with Google
                  </Button>
                  <Button variant="outline" onClick={() => handleNavigate('dsa')}>
                    Explore DSA Arena
                  </Button>
                </div>
              </div>
            ) : (
              <DashboardView
                dashboard={dashboard}
                leaderboard={leaderboard}
                onNavigate={handleNavigate}
              />
            )
          )}

          {route === 'roadmap' && (
            <RoadmapView
              dashboard={dashboard}
              onNavigate={handleNavigate}
              onOpenOnboarding={() => {
                if (!isAuthenticated) handleSignIn('roadmap');
                else setShowOnboarding(true);
              }}
            />
          )}

          {route === 'dsa' && (
            <DsaArenaView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              initialChallengeId={targetChallengeId}
              onRequireAuth={() => handleSignIn('dsa')}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'system-design' && (
            <SystemDesignStudioView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              initialChallengeId={targetChallengeId}
              onRequireAuth={() => handleSignIn('system-design')}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'security' && (
            <SecurityLabView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              initialChallengeId={targetChallengeId}
              onRequireAuth={() => handleSignIn('security')}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'problem-solving' && (
            <ProblemSolvingView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              onRequireAuth={() => handleSignIn('problem-solving')}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'cs-fundamentals' && (
            <CsFundamentalsView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              initialChallengeId={targetChallengeId}
              onRequireAuth={() => handleSignIn('cs-fundamentals')}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'debugging' && (
            <DebuggingArenaView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              initialChallengeId={targetChallengeId}
              onRequireAuth={() => handleSignIn('debugging')}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'skill-tree' && (
            <SkillTreeView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              onRequireAuth={() => handleSignIn('skill-tree')}
              onNavigate={handleNavigate}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'boss-battles' && (
            <BossBattlesView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              onRequireAuth={() => handleSignIn('boss-battles')}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'interviewer' && (
            <MockInterviewerView
              dashboard={dashboard}
              isAuthenticated={isAuthenticated}
              onRequireAuth={() => handleSignIn('interviewer')}
              onNavigate={handleNavigate}
              onReward={handleReward}
              onRefreshDashboard={loadDashboard}
            />
          )}

          {route === 'readiness' && (
            <ReadinessView dashboard={dashboard} onNavigate={handleNavigate} />
          )}

          {route === 'achievements' && <AchievementsView dashboard={dashboard} />}

          {route === 'leaderboard' && (
            <LeaderboardView
              isAuthenticated={isAuthenticated}
              onInspectProfile={(u) => setPublicProfileUsername(u)}
            />
          )}

          {route === 'profile' && (
            dashboard ? (
              <ProfileView
                dashboard={dashboard}
                onSaveProfile={handleProfileSave}
                onInspectPublic={(u) => setPublicProfileUsername(u)}
              />
            ) : (
              <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 my-10">
                <h2 className="text-lg font-bold text-[#0F172A]">Sign in to manage your profile</h2>
                <Button variant="accent" onClick={() => handleSignIn('profile')}>
                  Sign In with Google
                </Button>
              </div>
            )
          )}
          </motion.div>
        </main>
      </div>

      {/* Onboarding Wizard Modal */}
      {showOnboarding && dashboard && (
        <OnboardingModal
          user={dashboard.user}
          onSkip={() => setShowOnboarding(false)}
          onComplete={async (updates) => {
            await handleProfileSave(updates);
            setShowOnboarding(false);
            toast.success('Your personalized DevForge roadmap is ready.');
          }}
        />
      )}

      {/* Level-Up Celebration Modal */}
      {levelUpReward && (
        <LevelUpModal reward={levelUpReward} onClose={() => setLevelUpReward(null)} />
      )}

      {/* Shareable Public Profile Modal */}
      {publicProfileUsername && (
        <PublicProfileModal
          username={publicProfileUsername}
          onClose={() => setPublicProfileUsername(null)}
        />
      )}

      {/* Context-Aware Floating Problem-Solving AI Tutor across arenas */}
      {route !== 'problem-solving' && route !== 'interviewer' && (
        <FloatingProblemSolvingTutor context={{ arena: ROUTE_TITLES[route] }} />
      )}
    </div>
    </MotionConfig>
  );
}
