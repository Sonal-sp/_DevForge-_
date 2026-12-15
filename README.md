# ⚒️ DevForge
### Think Like an Engineer. Build Like One.

**DevForge** is an AI-powered, gamified engineering interview preparation platform designed to help computer science students and software engineers develop real-world engineering intuition.

Go beyond memorizing algorithms. Learn to design scalable systems, identify security vulnerabilities, debug complex issues, reason through technical problems, and tackle engineering interviews through interactive challenges.

> Don't just solve problems. Think, build, secure, and engineer.

<p align="center">
  <a href="https://devforge-indol.vercel.app/"><strong>🚀 Explore Live Demo</strong></a>
</p>

---

## 🎯 Why DevForge?

Traditional interview preparation often focuses on solving isolated coding problems. However, real engineering interviews evaluate much more:

- Can you design scalable and fault-tolerant systems?
- Can you identify vulnerabilities before attackers do?
- Can you debug unfamiliar code under pressure?
- Can you reason about trade-offs and edge cases?
- Can you explain the complexity and architecture behind your decisions?

DevForge brings these engineering disciplines together in one interactive learning environment.

## 🧩 Core Practice Arenas

DevForge features six integrated practice environments, each targeting a different engineering competency.

### 1. 💻 DSA Arena
Master algorithmic thinking through curated coding challenges.

- Array, Tree, Graph, and Dynamic Programming problems.
- Isolated server-side Node.js code execution and test validation.
- Runtime reporting and submission history.
- Progressive hints to encourage independent problem-solving.
- Interactive algorithm visualizations for Hash Maps and Sliding Windows.

### 2. 🏗️ System Design Studio
Learn to architect scalable distributed systems through an interactive architecture canvas.

- Drag-and-drop architecture components using React Flow.
- Design systems using Load Balancers, Caches, Queues, CDNs, and Databases.
- Save and revisit architecture diagrams.
- Automated architectural review and scoring.
- Animated distributed traffic visualization.
- Explore Cache Hits, Cache Misses, Backfilling, and Write Surges.

### 3. 🔐 Security Lab
Develop practical application security knowledge through vulnerability analysis.

Explore common OWASP-related vulnerabilities:

- SQL Injection
- Cross-Site Scripting (XSS)
- JWT Forgery
- Insecure Direct Object References (IDOR)
- Cross-Site Request Forgery (CSRF)
- Server-Side Request Forgery (SSRF)

Additional capabilities:
- Isolated vulnerable-code auditing exercises.
- Secure vs. insecure code comparisons.
- Vulnerability impact assessment.
- Interactive Attack vs. Defense execution traces.

### 4. 🧠 Logical Problem-Solving Arena
Develop the ability to think through unfamiliar engineering problems.

- Write your reasoning before revealing solutions.
- Evaluate answers based on correctness, decomposition, efficiency, and edge cases.
- Practice structured engineering reasoning.
- Use an integrated AI tutor for guided problem-solving.
- Learn through Socratic hints instead of immediately receiving solutions.

### 5. ⚙️ CS Fundamentals
Strengthen the fundamental concepts expected in technical interviews.

Practice scenario-based questions covering:

- Operating Systems
- DBMS and Transactions
- Database Indexing
- TCP/IP and HTTP Networking
- Concurrency and Synchronization

### 6. 🐛 Debugging & Code Review Arena
Build practical debugging skills by diagnosing realistic software engineering issues.

Practice identifying and resolving:
- Infinite loops
- N+1 database query problems
- Race conditions
- Logical errors
- Performance bottlenecks

Timed challenges encourage efficient root-cause analysis and structured debugging.

---

## 🤖 AI-Powered Interview & Tutoring Suite

DevForge integrates AI into the learning process to make technical preparation more interactive and adaptive.

### AI Mock Interviewer

Simulate technical interviews across five categories:

- Data Structures & Algorithms
- System Design
- Cybersecurity
- Computer Science Fundamentals
- Mixed Technical Interviews

**Interview capabilities:**
- Adaptive interview questions.
- Three difficulty levels: Junior, Mid-Level, and Senior / Staff.
- Live interview timer and turn tracking.
- Integrated code and system design scratchpad.
- Socratic hints and contextual nudges.
- Structured hiring scorecards.
- Guest practice mode and authenticated XP-earning mode.

### Problem-Solving AI Tutor

An integrated engineering tutor available inside practice arenas and through a floating chatbot interface.

Supports three learning modes:

| Mode | Purpose |
|---|---|
| Socratic | Guided questioning without directly revealing answers |
| Walkthrough | Step-by-step explanation of a problem |
| Big-O | Complexity analysis and optimization |

The tutor provides context-aware assistance based on the active practice environment.

---

## 🎬 Interactive Visual Learning

DevForge focuses on understanding how systems and algorithms work internally, rather than simply presenting theoretical explanations.

### Algorithm Visualizer
- Step-by-step execution.
- Play, Pause, and Step controls.
- Two Sum Hash Map visualization.
- Sliding Window pointer movement.

### Distributed Traffic Visualizer

Explore how requests move through a distributed architecture:

`Client → Load Balancer → App Cluster → Redis / PostgreSQL / Kafka`

Visualize:
- Cache Hits
- Cache Misses and Backfilling
- 100× Write Surges

### SQL Injection vs. Secure Queries

An interactive comparison demonstrating:
- How SQL string concatenation can alter query parsing.
- How parameterized queries prevent injection.
- How safe `$1` parameter binding works.

---

## 🎮 Gamification & Progression System

Learning becomes more engaging through a structured engineering progression system.

### Developer Ranks

Progress through 10 developer ranks, starting at:

**Level 1: Code Rookie → Level 10: Engineering Master**

### Verified XP Ledger
- Server-enforced XP rewards.
- Duplicate reward and farming prevention.
- XP across coding, architecture, security, quests, and interviews.

### Skill Trees
Unlock prerequisite-based mastery paths across:
- Data Structures & Algorithms
- Distributed Architecture
- Application Security

### Engineering Readiness Score

Track actual technical competency independently from habit-based XP.

Monitor your progress across all six engineering domains.

### Additional Progression Features
- Multi-stage Boss Battles.
- Daily Quests and Weekly Missions.
- Achievement Badges.
- Learning Streaks.
- GitHub-style activity heatmap.
- Weekly and All-Time Leaderboards.
- Shareable Developer Profiles.

---

## 🛠️ Tech Stack

DevForge is built using a modern full-stack architecture.

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4 |
| Animations | Motion (`motion/react`) |
| UI Components | Lucide Icons, Sonner |
| Data Visualization | Recharts |
| Architecture Canvas | React Flow (`@xyflow/react`) |
| Backend | Node.js, Express, TypeScript (`tsx`) |
| Database | PostgreSQL |
| ORM | Drizzle ORM |
| Authentication | Firebase Authentication |
| Server Authentication | Firebase Admin SDK |
| AI Integration | Google GenAI SDK (`@google/genai`) |
| Code Execution | Isolated server-side Node.js test runner |

---

## 🏛️ Project Architecture

DevForge follows a full-stack architecture separating the interactive frontend, backend services, authentication, AI integration, and persistent data layer.

```text
DevForge/
│
├── server.ts
├── index.html
├── package.json
│
├── src/
│   ├── App.tsx
│   │
│   ├── components/
│   │   ├── LandingPage.tsx
│   │   ├── DashboardView.tsx
│   │   ├── DsaArenaView.tsx
│   │   ├── SystemDesignStudioView.tsx
│   │   ├── SecurityLabView.tsx
│   │   ├── ProblemSolvingView.tsx
│   │   ├── CsFundamentalsView.tsx
│   │   ├── DebuggingArenaView.tsx
│   │   ├── MockInterviewerView.tsx
│   │   ├── ProblemSolvingTutorChat.tsx
│   │   ├── InteractiveVisuals.tsx
│   │   ├── SkillTreeView.tsx
│   │   ├── BossBattlesView.tsx
│   │   ├── ReadinessView.tsx
│   │   ├── RoadmapView.tsx
│   │   ├── OnboardingModal.tsx
│   │   └── CommunityAndProfileViews.tsx
│   │
│   ├── data/
│   │   ├── Challenges
│   │   ├── Skill Trees
│   │   └── Gamification Config
│   │
│   ├── db/
│   │   └── Drizzle Schema & Database Connection
│   │
│   ├── lib/
│   │   └── Firebase Client Authentication
│   │
│   ├── middleware/
│   │   └── Firebase Token Verification
│   │
│   ├── server/
│   │   ├── Sandboxed DSA Runner
│   │   ├── XP Engine
│   │   └── Gemini AI Service
│   │
│   └── types/
│       └── Shared TypeScript Interfaces
│
└── README.md
```

### Architecture Highlights

- Component-based React frontend.
- Express backend for API and server-side operations.
- PostgreSQL persistence using Drizzle ORM.
- Firebase-based authentication with server-side ID token verification.
- Server-side Google GenAI integration.
- Isolated code execution for DSA submissions.
- Server-authoritative XP validation and reward management.

---

## 🚀 Getting Started

Follow these steps to set up DevForge locally.

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS)
- npm
- PostgreSQL
- Git
- A Firebase project with Google Authentication enabled
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Sonal-sp/DevForge.git
```

```bash
cd DevForge
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root and configure the credentials required by the application.

```env
DATABASE_URL=

GOOGLE_GENAI_API_KEY=

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

Use the actual environment variable names referenced by your application. Never commit API keys, Firebase private keys, or database credentials to GitHub.

### 4. Configure the Database

Set up your PostgreSQL database and configure the connection string in your environment variables.

Run the database migration or schema-generation commands defined in `package.json`.

### 5. Start the Development Server

Run the development command configured in your `package.json`.

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

---

## 🔒 Security Considerations

DevForge incorporates security concepts into both its learning experience and application architecture.

Key implementation considerations:

- Server-side Firebase ID token verification.
- Server-side API key management.
- Server-enforced XP validation.
- Duplicate reward prevention.
- Isolated execution of coding submissions.
- Secure database access patterns.

**Important:** Never expose privileged credentials or allow untrusted user code to execute directly inside the main application server. Production code execution should use a properly isolated sandbox with strict resource and network restrictions.

---

## 🎯 Who Is DevForge For?

- Computer Science and Engineering students.
- Software engineering aspirants.
- Students preparing for technical placements.
- Developers preparing for product-based company interviews.
- Engineers strengthening system design and security fundamentals.
- Anyone interested in practical software engineering.

---

## 🔮 Future Scope

Potential directions for expanding DevForge include:

- More advanced system design case studies.
- Multi-language coding support.
- Collaborative architecture design sessions.
- Personalized AI-generated learning paths.
- Company-specific interview preparation tracks.
- Advanced distributed systems simulations.
- More realistic production debugging scenarios.
- Community-created engineering challenges.

---

## 🤝 Contributing

Contributions, feature suggestions, bug reports, and improvements are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your implementation.
5. Submit a Pull Request with a clear description.

```bash
git checkout -b feature/your-feature-name
```

---

## 👩‍💻 Author

**Sonal Parmar**

Computer Engineering Student | Data Science & AI/ML Enthusiast | Developer

- GitHub: [@Sonal-sp](https://github.com/Sonal-sp)
- LinkedIn: [Connect with me](https://www.linkedin.com/)

---

## ⭐ Support the Project

If you find DevForge useful, consider giving the repository a ⭐ on GitHub.

Explore the platform, challenge yourself, and develop the mindset of an engineer.

<p align="center">
  <strong>⚒️ DevForge — Think Like an Engineer. Build Like One.</strong>
</p>
