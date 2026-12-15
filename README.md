# DevForge

**Think Like an Engineer. Build Like One.**

DevForge is an AI-powered, gamified engineering interview preparation platform built to help computer science students and software engineers develop real-world problem-solving intuition across algorithms, distributed systems, cybersecurity, debugging, and technical interviews.

> *"Don't just solve problems. Think, build, secure and engineer."*

---

## LIVE DEMO :https://devforge-indol.vercel.app/

## Key Features

### Six Integrated Practice Arenas
1. **DSA Arena** — Curated array, tree, graph, and dynamic programming challenges with an isolated server-side Node.js test runner, runtime reporting, progressive hints, submission history, and an interactive **Visual Guide** for hash map and sliding-window execution.
2. **System Design Studio** — Interactive architecture canvas powered by React Flow (`@xyflow/react`) for wiring Load Balancers, Caches, Queues, CDNs, and Databases, complete with persistent diagram saving, architectural review scoring, and an animated **Traffic Flow Visualizer**.
3. **Security Lab** — Isolated OWASP vulnerability code audits (SQL Injection, XSS, JWT forgery, IDOR, CSRF, SSRF) with impact assessment, secure-vs-insecure diffs, and an interactive **Attack vs. Defense Execution Trace**.
4. **Logical Problem Solving Arena** — Write-before-reveal engineering reasoning challenges evaluated on correctness, decomposition, efficiency, and edge cases, paired with an embedded **Problem-Solving AI Tutor**.
5. **CS Fundamentals** — Scenario-based drills covering Operating Systems, DBMS transactions and indexing, TCP/HTTP networking, and concurrency.
6. **Debugging & Code Review Arena** — Timed root-cause diagnosis for real-world bugs including infinite loops, N+1 query storms, and race conditions.

### AI-Powered Interview & Tutoring Suite
- **AI Mock Interviewer** — Adaptive technical interviews across *DSA*, *System Design*, *Cybersecurity*, *CS Fundamentals*, and *Mixed Technical* rounds. Includes difficulty calibration (*Junior*, *Mid-Level*, *Senior / Staff*), a live timer, turn tracking, a toggleable code/design scratchpad, Socratic nudge hints, structured hiring scorecards, and both instant guest practice mode and authenticated XP-earning mode.
- **Problem-Solving AI Tutor Chatbot** — Context-aware engineering tutor available inline in the Problem Solving Arena and via a floating drawer across all practice arenas, supporting **Socratic**, **Walkthrough**, and **Big-O** modes.

### Interactive Visual Learning & Animations
- **Algorithm Step-by-Step Visualizer** — Play/Pause/Step animations showing Two Sum $O(n)$ hash map lookups and Sliding Window pointer adjustments.
- **Distributed Traffic Architecture Visualizer** — Live animated packet flows across Client → Load Balancer → App Cluster → Redis Cache / PostgreSQL / Kafka Queue (*Cache Hit*, *Cache Miss + Backfill*, and *100× Write Surge*).
- **SQL Injection vs. Parameterized Query Visualizer** — Side-by-side animated trace demonstrating how raw string concatenation alters AST parsing versus safe `$1` parameter binding.

### Gamification & Progression Engine
- **Verified XP Ledger** — Server-enforced XP rewards with duplicate-farming prevention across DSA, System Design, Security, Daily Quests, Weekly Missions, Boss Battles, and Mock Interviews.
- **10 Developer Ranks** — Progress from *Level 1: Code Rookie* to *Level 10: Engineering Master* with level-up milestones.
- **Prerequisite-Gated Skill Trees** — Unlockable mastery paths across DSA, Distributed Architecture, and Application Security.
- **Engineering Readiness Score** — Competency analytics separated from habit XP so learners track genuine interview readiness across all six domains.
- **Boss Battles, Achievements, Streaks & Leaderboards** — Multi-stage production challenges, unlockable badges, GitHub-style daily activity heatmap, weekly/all-time leaderboards, and shareable developer profiles.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Vite, Lucide Icons, Motion (`motion/react`), Recharts, React Flow (`@xyflow/react`), Sonner |
| **Backend** | Node.js, Express, `tsx` |
| **Database** | PostgreSQL with Drizzle ORM (`drizzle-orm`, `pg`) |
| **Authentication** | Firebase Authentication (Google Sign-In) + `firebase-admin` server-side token verification |
| **AI Engine** | Server-side Google GenAI SDK (`@google/genai`) |

---

## Project Structure

```text
├── server.ts                          # Express API server & Vite middleware entry point
├── index.html                         # HTML entry point
├── package.json                       # Scripts and dependencies
├── src/
│   ├── App.tsx                        # Workspace shell, routing, auth state & floating tutor
│   ├── components/
│   │   ├── LandingPage.tsx            # Marketing landing page & interactive visual showcase
│   │   ├── DashboardView.tsx          # Gamified dashboard, quests, heatmap & charts
│   │   ├── DsaArenaView.tsx           # DSA problem list, editor & test runner UI
│   │   ├── SystemDesignStudioView.tsx # React Flow architecture canvas & review scorecard
│   │   ├── SecurityLabView.tsx        # OWASP vulnerability lab & hardened code diffs
│   │   ├── ProblemSolvingView.tsx     # Write-before-reveal reasoning workbench
│   │   ├── CsFundamentalsView.tsx     # OS, DBMS, networking & concurrency scenarios
│   │   ├── DebuggingArenaView.tsx     # Timed debugging & code review challenges
│   │   ├── MockInterviewerView.tsx    # Adaptive AI technical interviewer
│   │   ├── ProblemSolvingTutorChat.tsx# Inline & floating AI problem-solving tutor
│   │   ├── InteractiveVisuals.tsx     # Animated DSA, system traffic & security visualizers
│   │   ├── SkillTreeView.tsx          # Prerequisite-gated skill trees
│   │   ├── BossBattlesView.tsx        # Multi-stage engineering boss trials
│   │   ├── ReadinessView.tsx          # Engineering Readiness Score breakdown
│   │   ├── RoadmapView.tsx            # Personalized learning roadmap
│   │   ├── OnboardingModal.tsx        # Goal & skill-level onboarding wizard
│   │   └── CommunityAndProfileViews.tsx # Leaderboard, achievements & shareable profiles
│   ├── data/                          # Curated challenges, skill trees & gamification config
│   ├── db/                            # Drizzle PostgreSQL schema & connection pool
│   ├── lib/                           # Firebase client auth helper
│   ├── middleware/                    # Server-side Firebase ID token verification
│   ├── server/                        # Sandboxed DSA runner, XP engine & Gemini service
│   └── types/                         # Shared TypeScript interfaces
