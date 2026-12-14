export const XP_REWARDS = {
  dsa_easy: 10,
  dsa_medium: 25,
  dsa_hard: 50,
  system_design: 100,
  security: 30,
  daily_quest: 40,
  daily_quest_all_bonus: 50,
  weekly_mission: 150,
  mock_interview: 100,
  streak_7_day: 100,
  cs_fundamentals: 20,
  problem_solving: 35,
  debugging: 30,
  boss_battle: 200,
} as const;

export type XpRewardKey = keyof typeof XP_REWARDS;

export interface DeveloperLevel {
  level: number;
  title: string;
  minXp: number;
  nextXp: number;
  summary: string;
}

export const DEVELOPER_LEVELS: DeveloperLevel[] = [
  { level: 1, title: 'Code Rookie', minXp: 0, nextXp: 150, summary: 'Building foundational syntax and core array fluency.' },
  { level: 2, title: 'Logic Explorer', minXp: 150, nextXp: 350, summary: 'Decomposing problems with clarity and structured constraints.' },
  { level: 3, title: 'Problem Solver', minXp: 350, nextXp: 650, summary: 'Solving medium algorithmic and debugging scenarios reliably.' },
  { level: 4, title: 'Algorithm Hunter', minXp: 650, nextXp: 1050, summary: 'Mastering trees, graphs, hashing, and dynamic programming.' },
  { level: 5, title: 'System Thinker', minXp: 1050, nextXp: 1550, summary: 'Connecting API gateways, caches, queues, and storage layers.' },
  { level: 6, title: 'Backend Engineer', minXp: 1550, nextXp: 2200, summary: 'Shipping resilient services, transactions, and clean queries.' },
  { level: 7, title: 'Security Specialist', minXp: 2200, nextXp: 3000, summary: 'Auditing OWASP flaws and defending production APIs.' },
  { level: 8, title: 'System Architect', minXp: 3000, nextXp: 4000, summary: 'Designing fault-tolerant distributed architectures at scale.' },
  { level: 9, title: 'Engineering Strategist', minXp: 4000, nextXp: 5200, summary: 'Balancing latency, consistency, cost, and team velocity.' },
  { level: 10, title: 'Engineering Master', minXp: 5200, nextXp: 5200, summary: 'Interview-ready across algorithms, systems, security, and craft.' },
];

export function getLevelForXp(totalXp: number): {
  current: DeveloperLevel;
  next: DeveloperLevel | null;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
} {
  let current = DEVELOPER_LEVELS[0];
  for (const lvl of DEVELOPER_LEVELS) {
    if (totalXp >= lvl.minXp) {
      current = lvl;
    }
  }
  const next = DEVELOPER_LEVELS.find((l) => l.level === current.level + 1) ?? null;
  if (!next) {
    return {
      current,
      next: null,
      progressPercent: 100,
      xpIntoLevel: totalXp - current.minXp,
      xpNeededForNext: 0,
    };
  }
  const span = next.minXp - current.minXp;
  const xpIntoLevel = Math.max(0, totalXp - current.minXp);
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / span) * 100));
  return {
    current,
    next,
    progressPercent,
    xpIntoLevel,
    xpNeededForNext: Math.max(0, next.minXp - totalXp),
  };
}

export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  category: 'DSA' | 'System Design' | 'Cybersecurity' | 'Debugging' | 'Consistency' | 'Interviews' | 'Mastery';
  requirementText: string;
  targetCount: number;
}

export const ACHIEVEMENTS: AchievementBadge[] = [
  {
    id: 'first_commit',
    name: 'First Commit',
    description: 'Solve your first DSA problem with all test cases passing.',
    category: 'DSA',
    requirementText: '1 DSA problem solved',
    targetCount: 1,
  },
  {
    id: 'bug_hunter',
    name: 'Bug Hunter',
    description: 'Identify and fix 10 bugs across the Debugging Arena and Security Lab.',
    category: 'Debugging',
    requirementText: '10 bugs identified',
    targetCount: 10,
  },
  {
    id: 'algorithm_ninja',
    name: 'Algorithm Ninja',
    description: 'Solve 50 DSA problems across core data structures and algorithms.',
    category: 'DSA',
    requirementText: '50 DSA problems solved',
    targetCount: 50,
  },
  {
    id: 'architects_mind',
    name: "Architect's Mind",
    description: 'Complete 5 System Design architecture challenges with verified reviews.',
    category: 'System Design',
    requirementText: '5 system designs evaluated',
    targetCount: 5,
  },
  {
    id: 'security_guardian',
    name: 'Security Guardian',
    description: 'Complete 10 Cybersecurity & Secure Coding vulnerability challenges.',
    category: 'Cybersecurity',
    requirementText: '10 security labs completed',
    targetCount: 10,
  },
  {
    id: 'consistency_king',
    name: 'Consistency King',
    description: 'Maintain an uninterrupted 30-day engineering learning streak.',
    category: 'Consistency',
    requirementText: '30-day learning streak',
    targetCount: 30,
  },
  {
    id: 'debugging_detective',
    name: 'Debugging Detective',
    description: 'Debug 20 broken programs, queries, and API handlers accurately.',
    category: 'Debugging',
    requirementText: '20 debugging challenges solved',
    targetCount: 20,
  },
  {
    id: 'interview_ready',
    name: 'Interview Ready',
    description: 'Complete all five AI mock interview categories with evaluations.',
    category: 'Interviews',
    requirementText: 'All 5 interview categories',
    targetCount: 5,
  },
  {
    id: 'grand_engineer',
    name: 'Grand Engineer',
    description: 'Reach Developer Level 10 (Engineering Master).',
    category: 'Mastery',
    requirementText: 'Reach Level 10',
    targetCount: 10,
  },
];

export interface DailyQuestDef {
  id: string;
  title: string;
  module: 'dsa' | 'security' | 'cs_fundamentals' | 'system_design' | 'debugging' | 'problem_solving';
  moduleLabel: string;
  targetChallengeId: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  xpReward: number;
  description: string;
}

export const DAILY_QUEST_POOL: DailyQuestDef[] = [
  {
    id: 'dq-two-sum',
    title: 'Solve Two Sum in O(n) Time',
    module: 'dsa',
    moduleLabel: 'DSA Arena',
    targetChallengeId: 'two-sum',
    difficulty: 'Easy',
    xpReward: XP_REWARDS.daily_quest,
    description: 'Pass every test case using a single-pass hash map lookup.',
  },
  {
    id: 'dq-sqli',
    title: 'Audit a SQL Injection Endpoint',
    module: 'security',
    moduleLabel: 'Security Lab',
    targetChallengeId: 'sec-sqli-login',
    difficulty: 'Easy',
    xpReward: XP_REWARDS.daily_quest,
    description: 'Identify the injection vector, impact, and parameterized mitigation.',
  },
  {
    id: 'dq-caching-strategy',
    title: 'Choose the Right Caching Strategy',
    module: 'cs_fundamentals',
    moduleLabel: 'CS Fundamentals',
    targetChallengeId: 'cs-dbms-isolation',
    difficulty: 'Medium',
    xpReward: XP_REWARDS.daily_quest,
    description: 'Resolve a production concurrency and consistency scenario.',
  },
  {
    id: 'dq-lru-cache',
    title: 'Implement an O(1) LRU Cache',
    module: 'dsa',
    moduleLabel: 'DSA Arena',
    targetChallengeId: 'lru-cache',
    difficulty: 'Medium',
    xpReward: XP_REWARDS.daily_quest,
    description: 'Combine map ordering with constant-time eviction semantics.',
  },
  {
    id: 'dq-debug-race',
    title: 'Patch a Race Condition in Transfer API',
    module: 'debugging',
    moduleLabel: 'Debugging Arena',
    targetChallengeId: 'dbg-race-transfer',
    difficulty: 'Medium',
    xpReward: XP_REWARDS.daily_quest,
    description: 'Eliminate double-spend check-then-act bugs with atomic updates.',
  },
  {
    id: 'dq-design-url',
    title: 'Architect a Global URL Shortener',
    module: 'system_design',
    moduleLabel: 'System Design Studio',
    targetChallengeId: 'sd-url-shortener',
    difficulty: 'Medium',
    xpReward: XP_REWARDS.daily_quest,
    description: 'Design read-heavy redirect routing with cache and base62 generation.',
  },
];

export function getTodaysQuests(dateStr: string): DailyQuestDef[] {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) % 997;
  }
  // Always ensure 3 distinct modules for today's quests
  const dsaPool = DAILY_QUEST_POOL.filter((q) => q.module === 'dsa');
  const secPool = DAILY_QUEST_POOL.filter((q) => q.module === 'security' || q.module === 'debugging');
  const sysPool = DAILY_QUEST_POOL.filter(
    (q) => q.module === 'cs_fundamentals' || q.module === 'system_design',
  );
  return [
    dsaPool[hash % dsaPool.length],
    secPool[hash % secPool.length],
    sysPool[hash % sysPool.length],
  ];
}

export interface WeeklyMissionDef {
  id: string;
  title: string;
  description: string;
  metricKey: 'dsa_solved' | 'system_design_completed' | 'security_completed' | 'interviews_completed';
  target: number;
  xpReward: number;
}

export const WEEKLY_MISSIONS: WeeklyMissionDef[] = [
  {
    id: 'wm-dsa-10',
    title: 'Solve 10 DSA Problems',
    description: 'Complete verified algorithmic challenges across topics.',
    metricKey: 'dsa_solved',
    target: 10,
    xpReward: XP_REWARDS.weekly_mission,
  },
  {
    id: 'wm-sd-2',
    title: 'Complete 2 System Design Architectures',
    description: 'Build, annotate, and evaluate two distributed system diagrams.',
    metricKey: 'system_design_completed',
    target: 2,
    xpReward: XP_REWARDS.weekly_mission,
  },
  {
    id: 'wm-sec-5',
    title: 'Identify 5 Security Vulnerabilities',
    description: 'Audit and remediate insecure production code snippets.',
    metricKey: 'security_completed',
    target: 5,
    xpReward: XP_REWARDS.weekly_mission,
  },
  {
    id: 'wm-interview-1',
    title: 'Complete 1 AI Mock Interview',
    description: 'Finish a full technical interview session and review your scorecard.',
    metricKey: 'interviews_completed',
    target: 1,
    xpReward: XP_REWARDS.weekly_mission,
  },
];

export interface SkillTreeNodeDef {
  id: string;
  tree: 'dsa' | 'system_design' | 'security';
  title: string;
  subtitle: string;
  prerequisites: string[];
  requiredChallengeIds: string[];
  lessonSummary: string;
  keyTakeaways: string[];
  recommendedRoute: string;
  col: number;
  row: number;
}

export const SKILL_TREE_NODES: SkillTreeNodeDef[] = [
  // DSA TREE: Arrays -> Strings -> Hashing -> Trees -> Graphs -> Dynamic Programming
  {
    id: 'dsa-arrays',
    tree: 'dsa',
    title: 'Arrays & Two Pointers',
    subtitle: 'Contiguous memory, sliding windows, prefix sums',
    prerequisites: [],
    requiredChallengeIds: ['two-sum'],
    lessonSummary:
      'Arrays underpin nearly every linear-time pattern. Master index invariants, in-place partitioning, and sliding windows before introducing auxiliary data structures.',
    keyTakeaways: [
      'Prefer O(1) space two-pointer scans on sorted or monotonic sequences.',
      'Precompute prefix sums to turn O(n) range queries into O(1) lookups.',
      'Always verify empty-array and single-element boundary indices.',
    ],
    recommendedRoute: 'dsa',
    col: 0,
    row: 0,
  },
  {
    id: 'dsa-strings',
    tree: 'dsa',
    title: 'Strings & Sliding Window',
    subtitle: 'Character frequency maps, substrings, parsing',
    prerequisites: ['dsa-arrays'],
    requiredChallengeIds: ['longest-substring-no-repeat'],
    lessonSummary:
      'String problems test your ability to maintain rolling state across variable-length windows without re-scanning characters.',
    keyTakeaways: [
      'Track last-seen character indices to jump left pointers cleanly in O(1).',
      'Watch Unicode vs ASCII assumptions and string immutability costs.',
      'Stack-based validation handles nested delimiters cleanly in one pass.',
    ],
    recommendedRoute: 'dsa',
    col: 1,
    row: 0,
  },
  {
    id: 'dsa-hashing',
    tree: 'dsa',
    title: 'Hashing & Caching',
    subtitle: 'Hash maps, frequency buckets, O(1) LRU structures',
    prerequisites: ['dsa-strings'],
    requiredChallengeIds: ['top-k-frequent'],
    lessonSummary:
      'Hash tables trade O(n) memory to collapse nested O(n²) scans into linear time. Combine maps with linked structures for deterministic eviction.',
    keyTakeaways: [
      'Recognize complement lookups and grouping keys immediately.',
      'Bucket sort on frequency arrays avoids O(n log n) sorting overhead.',
      'Understand hash collision worst-case behavior and load factors.',
    ],
    recommendedRoute: 'dsa',
    col: 2,
    row: 0,
  },
  {
    id: 'dsa-trees',
    tree: 'dsa',
    title: 'Trees & Hierarchical Traversal',
    subtitle: 'BFS queues, DFS recursion, BST invariants',
    prerequisites: ['dsa-hashing'],
    requiredChallengeIds: ['binary-tree-level-order'],
    lessonSummary:
      'Trees model recursive decomposition. Master iterative level-order BFS alongside pre/in/post-order DFS state propagation.',
    keyTakeaways: [
      'Level-order traversal isolates depth layers by snapshotting queue length.',
      'Validate BST bounds top-down using min/max constraints rather than local parent checks.',
      'Know recursion stack depth limits on skewed trees.',
    ],
    recommendedRoute: 'dsa',
    col: 3,
    row: 0,
  },
  {
    id: 'dsa-graphs',
    tree: 'dsa',
    title: 'Graphs & Connectivity',
    subtitle: 'Adjacency lists, BFS shortest path, flood fill',
    prerequisites: ['dsa-trees'],
    requiredChallengeIds: ['number-of-islands'],
    lessonSummary:
      'Graphs generalize grids, networks, and dependency DAGs. Guard against cycles using visited sets and choose BFS for unweighted shortest paths.',
    keyTakeaways: [
      'Mark nodes visited upon enqueueing in BFS to prevent duplicate queue explosions.',
      'Model implicit state transitions (grids, word transformations) as graph edges.',
      'Use Kahn’s algorithm (in-degree queue) for topological dependency ordering.',
    ],
    recommendedRoute: 'dsa',
    col: 4,
    row: 0,
  },
  {
    id: 'dsa-dp',
    tree: 'dsa',
    title: 'Dynamic Programming',
    subtitle: 'Optimal substructure, state transitions, memoization',
    prerequisites: ['dsa-graphs'],
    requiredChallengeIds: ['coin-change'],
    lessonSummary:
      'Dynamic programming eliminates exponential recomputation by caching overlapping subproblem states in top-down or bottom-up tables.',
    keyTakeaways: [
      'Define the exact meaning of dp[i] before writing any loop.',
      'Check base cases and unreachable sentinel values (Infinity / -1).',
      'Optimize 2D tables down to 1D rolling arrays once recurrence is proven.',
    ],
    recommendedRoute: 'dsa',
    col: 5,
    row: 0,
  },

  // SYSTEM DESIGN TREE: Fundamentals -> API Design -> Caching -> Load Balancing -> Distributed Systems -> Advanced Architecture
  {
    id: 'sd-fundamentals',
    tree: 'system_design',
    title: 'Scalability Fundamentals',
    subtitle: 'Latency budgets, throughput estimation, vertical vs horizontal',
    prerequisites: [],
    requiredChallengeIds: ['sd-url-shortener'],
    lessonSummary:
      'Every architecture begins with back-of-the-envelope capacity planning: QPS, read/write ratio, payload size, and tail latency SLAs.',
    keyTakeaways: [
      'Separate read paths from write paths early when ratios exceed 10:1.',
      'Estimate storage over 5 years including replication overhead.',
      'Identify single points of failure before optimizing micro-latencies.',
    ],
    recommendedRoute: 'system-design',
    col: 0,
    row: 0,
  },
  {
    id: 'sd-api',
    tree: 'system_design',
    title: 'API Design & Gateways',
    subtitle: 'REST contracts, idempotency, rate limiting, pagination',
    prerequisites: ['sd-fundamentals'],
    requiredChallengeIds: ['sd-url-shortener'],
    lessonSummary:
      'Well-designed API boundaries protect downstream services with authentication, cursor pagination, idempotency keys, and token-bucket rate limits.',
    keyTakeaways: [
      'Use idempotency keys for all financial and state-mutating POST requests.',
      'Prefer cursor-based pagination over OFFSET for high-churn feeds.',
      'Terminate TLS and enforce auth/rate limits at the API Gateway edge.',
    ],
    recommendedRoute: 'system-design',
    col: 1,
    row: 0,
  },
  {
    id: 'sd-caching',
    tree: 'system_design',
    title: 'Caching & CDNs',
    subtitle: 'Cache-aside, write-through, eviction, thundering herd',
    prerequisites: ['sd-api'],
    requiredChallengeIds: ['sd-instagram'],
    lessonSummary:
      'Strategic caching cuts database load by 90%+. Understand TTL jitter, cache invalidation trade-offs, and CDN edge delivery for static media.',
    keyTakeaways: [
      'Use Cache-Aside for general read-heavy workloads with bounded TTLs.',
      'Protect against cache stampedes with single-flight request coalescing.',
      'Offload binary blobs (images/video) to Object Storage + CDN, never DBs.',
    ],
    recommendedRoute: 'system-design',
    col: 2,
    row: 0,
  },
  {
    id: 'sd-lb',
    tree: 'system_design',
    title: 'Load Balancing & Stateless Tiers',
    subtitle: 'L4 vs L7 routing, health checks, consistent hashing',
    prerequisites: ['sd-caching'],
    requiredChallengeIds: ['sd-instagram'],
    lessonSummary:
      'Stateless application servers behind redundant L7 load balancers allow horizontal autoscaling and zero-downtime deployments.',
    keyTakeaways: [
      'Externalize sessions to Redis or signed tokens so any app node can serve requests.',
      'Use consistent hashing for stateful caches and WebSocket connection pools.',
      'Configure active health checks and graceful connection draining.',
    ],
    recommendedRoute: 'system-design',
    col: 3,
    row: 0,
  },
  {
    id: 'sd-distributed',
    tree: 'system_design',
    title: 'Distributed Systems & Queues',
    subtitle: 'Async fan-out, Kafka/SQS, replication, sharding, CAP',
    prerequisites: ['sd-lb'],
    requiredChallengeIds: ['sd-whatsapp'],
    lessonSummary:
      'Decouple slow or bursty work using durable message queues. Partition databases cleanly while reasoning explicitly about CAP trade-offs.',
    keyTakeaways: [
      'Buffer write spikes with message queues and idempotent consumers.',
      'Choose shard keys carefully to prevent hot partitions (celebrity problem).',
      'Acknowledge eventual consistency delays across read replicas.',
    ],
    recommendedRoute: 'system-design',
    col: 4,
    row: 0,
  },
  {
    id: 'sd-advanced',
    tree: 'system_design',
    title: 'Advanced Global Architecture',
    subtitle: 'Multi-region failover, geospatial indexing, adaptive streaming',
    prerequisites: ['sd-distributed'],
    requiredChallengeIds: ['sd-uber'],
    lessonSummary:
      'Combine real-time geospatial streams, multi-region replication, backpressure, and observability for planetary-scale systems.',
    keyTakeaways: [
      'Design circuit breakers and graceful degradation when dependencies stall.',
      'Use geo-hashing / quadtrees for low-latency nearby-driver queries.',
      'Instrument p95/p99 latency, saturation, and error budgets per tier.',
    ],
    recommendedRoute: 'system-design',
    col: 5,
    row: 0,
  },

  // SECURITY TREE: Security Basics -> Authentication -> OWASP -> Secure APIs -> Threat Modelling -> Advanced Security
  {
    id: 'sec-basics',
    tree: 'security',
    title: 'Security Fundamentals',
    subtitle: 'CIA triad, least privilege, defense in depth, hashing',
    prerequisites: [],
    requiredChallengeIds: ['sec-password-hashing'],
    lessonSummary:
      'Secure engineering starts with threat awareness: never trust client input, minimize privilege, and separate cryptographic hashing from encryption.',
    keyTakeaways: [
      'Hash passwords with slow, salted KDFs (Argon2id, scrypt, bcrypt) — never MD5/SHA256.',
      'Fail closed whenever an authorization or validation check errors.',
      'Keep private secrets strictly in server-side runtime environments.',
    ],
    recommendedRoute: 'security',
    col: 0,
    row: 0,
  },
  {
    id: 'sec-auth',
    tree: 'security',
    title: 'Authentication & Sessions',
    subtitle: 'JWT verification, OAuth2/OIDC, cookie flags, CSRF',
    prerequisites: ['sec-basics'],
    requiredChallengeIds: ['sec-jwt-none'],
    lessonSummary:
      'Authentication flaws compromise entire user bases. Enforce explicit JWT algorithm allowlists, short expiry, and CSRF protections.',
    keyTakeaways: [
      'Always pin allowed signing algorithms in JWT verification (`algorithms: ["RS256"]`).',
      'Use HttpOnly, Secure, SameSite cookie flags when using cookie sessions.',
      'Rotate session tokens on privilege elevation and login.',
    ],
    recommendedRoute: 'security',
    col: 1,
    row: 0,
  },
  {
    id: 'sec-owasp',
    tree: 'security',
    title: 'OWASP Injection & XSS',
    subtitle: 'Parameterized SQL, output encoding, CSP headers',
    prerequisites: ['sec-auth'],
    requiredChallengeIds: ['sec-sqli-login'],
    lessonSummary:
      'Separate code from data everywhere: parameterized queries for SQL and contextual output encoding for HTML/DOM rendering.',
    keyTakeaways: [
      'Never concatenate untrusted user strings into SQL, shell, or template strings.',
      'Avoid raw HTML injection sinks (`dangerouslySetInnerHTML`, `innerHTML`).',
      'Enforce strict Content-Security-Policy headers as defense in depth.',
    ],
    recommendedRoute: 'security',
    col: 2,
    row: 0,
  },
  {
    id: 'sec-apis',
    tree: 'security',
    title: 'Secure API Engineering',
    subtitle: 'Object-level authorization (IDOR), rate limiting, validation',
    prerequisites: ['sec-owasp'],
    requiredChallengeIds: ['sec-idor-invoice'],
    lessonSummary:
      'Broken Object Level Authorization (BOLA/IDOR) is the #1 API flaw. Verify resource ownership on every single read and mutation.',
    keyTakeaways: [
      'Scope every database query by authenticated `userId` or verified role.',
      'Apply per-user and per-IP rate limiting on auth and expensive endpoints.',
      'Validate request schemas strictly and reject unexpected mass-assignment fields.',
    ],
    recommendedRoute: 'security',
    col: 3,
    row: 0,
  },
  {
    id: 'sec-threat',
    tree: 'security',
    title: 'Threat Modeling & SSRF',
    subtitle: 'STRIDE analysis, trust boundaries, outbound egress filtering',
    prerequisites: ['sec-apis'],
    requiredChallengeIds: ['sec-ssrf-webhook'],
    lessonSummary:
      'Systematically map trust boundaries using STRIDE before shipping features that fetch URLs, process webhooks, or parse user files.',
    keyTakeaways: [
      'Block private/link-local/metadata IP ranges (169.254.169.254, 10.0.0.0/8) on server fetches.',
      'Validate URL schemes strictly to http/https and pin allowed hostnames.',
      'Isolate untrusted workloads in restricted sandboxes with hard CPU/memory caps.',
    ],
    recommendedRoute: 'security',
    col: 4,
    row: 0,
  },
  {
    id: 'sec-advanced',
    tree: 'security',
    title: 'Advanced Security Architecture',
    subtitle: 'Zero-trust microservices, key rotation, audit logging',
    prerequisites: ['sec-threat'],
    requiredChallengeIds: ['sec-csrf-transfer'],
    lessonSummary:
      'Build auditable, zero-trust systems with mTLS, envelope encryption, immutable security logs, and automated secret rotation.',
    keyTakeaways: [
      'Authenticate service-to-service calls even inside private VPC subnets.',
      'Log authentication failures and privilege changes without recording secrets/PII.',
      'Design incident kill-switches and key revocation paths ahead of time.',
    ],
    recommendedRoute: 'security',
    col: 5,
    row: 0,
  },
];

export const SEEDED_DEMO_LEADERBOARD = [
  {
    username: 'priya_arch',
    displayName: 'Priya Nair',
    avatarUrl: '/src/assets/images/avatar_engineer_architect_1797229509765.jpg',
    totalXp: 4380,
    weeklyXp: 640,
    monthlyXp: 1920,
    currentLevel: 9,
    currentStreak: 24,
    readinessScore: 89,
    isSeededDemo: true,
    isFriend: true,
  },
  {
    username: 'marcus_chen',
    displayName: 'Marcus Chen',
    avatarUrl: '/src/assets/images/avatar_engineer_lead_1797229509492.jpg',
    totalXp: 3620,
    weeklyXp: 510,
    monthlyXp: 1610,
    currentLevel: 8,
    currentStreak: 19,
    readinessScore: 84,
    isSeededDemo: true,
    isFriend: true,
  },
  {
    username: 'elena_sec',
    displayName: 'Elena Rostova',
    avatarUrl: '',
    totalXp: 2890,
    weeklyXp: 470,
    monthlyXp: 1380,
    currentLevel: 7,
    currentStreak: 15,
    readinessScore: 81,
    isSeededDemo: true,
    isFriend: false,
  },
  {
    username: 'devon_sys',
    displayName: 'Devon Brooks',
    avatarUrl: '',
    totalXp: 2140,
    weeklyXp: 390,
    monthlyXp: 1120,
    currentLevel: 6,
    currentStreak: 11,
    readinessScore: 76,
    isSeededDemo: true,
    isFriend: true,
  },
  {
    username: 'aisha_algo',
    displayName: 'Aisha Patel',
    avatarUrl: '',
    totalXp: 1490,
    weeklyXp: 325,
    monthlyXp: 890,
    currentLevel: 5,
    currentStreak: 9,
    readinessScore: 72,
    isSeededDemo: true,
    isFriend: false,
  },
  {
    username: 'liam_debug',
    displayName: 'Liam O’Connor',
    avatarUrl: '',
    totalXp: 920,
    weeklyXp: 210,
    monthlyXp: 540,
    currentLevel: 4,
    currentStreak: 6,
    readinessScore: 65,
    isSeededDemo: true,
    isFriend: true,
  },
];
