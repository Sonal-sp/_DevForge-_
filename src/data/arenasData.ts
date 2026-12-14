// System Design, Security Lab, Problem Solving, CS Fundamentals, Debugging, and Boss Battles datasets

export interface SystemDesignChallenge {
  id: string;
  title: string;
  category: string;
  difficulty: 'Medium' | 'Hard';
  xpReward: number;
  scaleTargets: string[];
  requirements: string[];
  expectedComponents: string[];
  tradeoffsToConsider: string[];
  starterNodes: Array<{ id: string; type: string; position: { x: number; y: number }; data: { label: string; kind: string } }>;
  starterEdges: Array<{ id: string; source: string; target: string; animated?: boolean }>;
}

export const SYSTEM_DESIGN_COMPONENTS = [
  { kind: 'client', label: 'Client (Web / Mobile)', group: 'Edge' },
  { kind: 'cdn', label: 'CDN Edge Network', group: 'Edge' },
  { kind: 'gateway', label: 'API Gateway', group: 'Ingress' },
  { kind: 'loadbalancer', label: 'Load Balancer', group: 'Ingress' },
  { kind: 'appserver', label: 'Application Server', group: 'Compute' },
  { kind: 'cache', label: 'Distributed Cache (Redis)', group: 'Data' },
  { kind: 'database', label: 'Primary Database (SQL/NoSQL)', group: 'Data' },
  { kind: 'queue', label: 'Message Queue (Kafka/SQS)', group: 'Async' },
  { kind: 'storage', label: 'Object Storage (S3/GCS)', group: 'Data' },
] as const;

export const SYSTEM_DESIGN_CHALLENGES: SystemDesignChallenge[] = [
  {
    id: 'sd-url-shortener',
    title: 'Design a Global URL Shortener',
    category: 'High-Read Caching & Hashing',
    difficulty: 'Medium',
    xpReward: 100,
    scaleTargets: ['100M new URLs/month', '100:1 read-to-write ratio', '< 20ms redirect p99'],
    requirements: [
      'Generate unique, collision-free 7-character short aliases.',
      'Redirect short URLs with low latency globally.',
      'Track click analytics asynchronously without slowing redirects.',
    ],
    expectedComponents: ['client', 'loadbalancer', 'appserver', 'cache', 'database'],
    tradeoffsToConsider: [
      '301 Permanent vs 302 Temporary redirects (browser caching vs analytics accuracy)',
      'Base62 counter/KGS vs MD5 hash truncation collision handling',
      'Redis cache-aside eviction strategy for viral links',
    ],
    starterNodes: [
      { id: 'n1', type: 'archNode', position: { x: 40, y: 140 }, data: { label: 'Client (Web / Mobile)', kind: 'client' } },
      { id: 'n2', type: 'archNode', position: { x: 290, y: 140 }, data: { label: 'Load Balancer', kind: 'loadbalancer' } },
    ],
    starterEdges: [{ id: 'e1-2', source: 'n1', target: 'n2', animated: true }],
  },
  {
    id: 'sd-instagram',
    title: 'Design Instagram',
    category: 'Social Feeds & Media Delivery',
    difficulty: 'Hard',
    xpReward: 100,
    scaleTargets: ['500M DAU', '100M photo/reel uploads daily', 'Feed load < 250ms'],
    requirements: [
      'Upload and serve high-resolution photos and videos globally via CDN.',
      'Generate personalized home feeds handling celebrity fan-out.',
      'Support likes, comments, and follower graph consistency.',
    ],
    expectedComponents: ['client', 'cdn', 'gateway', 'appserver', 'cache', 'database', 'queue', 'storage'],
    tradeoffsToConsider: [
      'Hybrid fan-out-on-write (regular users) + fan-out-on-read (celebrities > 1M followers)',
      'Pre-signed direct-to-object-storage uploads + async thumbnail transcoding via Queue',
      'Sharding media metadata by user_id vs media_id',
    ],
    starterNodes: [
      { id: 'n1', type: 'archNode', position: { x: 30, y: 130 }, data: { label: 'Client (Web / Mobile)', kind: 'client' } },
      { id: 'n2', type: 'archNode', position: { x: 280, y: 60 }, data: { label: 'CDN Edge Network', kind: 'cdn' } },
      { id: 'n3', type: 'archNode', position: { x: 280, y: 210 }, data: { label: 'API Gateway', kind: 'gateway' } },
    ],
    starterEdges: [
      { id: 'e1-2', source: 'n1', target: 'n2' },
      { id: 'e1-3', source: 'n1', target: 'n3', animated: true },
    ],
  },
  {
    id: 'sd-whatsapp',
    title: 'Design WhatsApp',
    category: 'Real-Time Messaging & Queues',
    difficulty: 'Hard',
    xpReward: 100,
    scaleTargets: ['2B users', '100B messages/day', 'Sub-100ms delivery'],
    requirements: [
      '1-on-1 and group messaging with sent/delivered/read receipts.',
      'Reliable offline message buffering until recipient reconnects.',
      'Media sharing and end-to-end encryption awareness.',
    ],
    expectedComponents: ['client', 'loadbalancer', 'appserver', 'queue', 'cache', 'database', 'storage'],
    tradeoffsToConsider: [
      'Persistent WebSocket gateway servers + Redis session-to-server routing map',
      'Ordering guarantees per conversation using snowflake IDs or sequence numbers',
      'Heartbeat intervals vs presence service fan-out overhead',
    ],
    starterNodes: [
      { id: 'n1', type: 'archNode', position: { x: 40, y: 140 }, data: { label: 'Client (Web / Mobile)', kind: 'client' } },
    ],
    starterEdges: [],
  },
  {
    id: 'sd-youtube',
    title: 'Design YouTube',
    category: 'Video Streaming & Transcoding Pipelines',
    difficulty: 'Hard',
    xpReward: 100,
    scaleTargets: ['500 hours uploaded/min', '1B hours watched/day', 'Adaptive bitrate streaming'],
    requirements: [
      'Resumable chunked video upload and multi-resolution DAG transcoding.',
      'Adaptive HLS/DASH streaming from edge CDN nodes.',
      'Metadata search, view counters, and recommendation pipeline.',
    ],
    expectedComponents: ['client', 'cdn', 'gateway', 'appserver', 'queue', 'storage', 'database', 'cache'],
    tradeoffsToConsider: [
      'Chunked parallel transcoding workers fed by durable message queues',
      'Hot video caching at ISP-embedded edge PoPs vs cold tail storage',
      'Eventual consistency for view counters via batched stream aggregation',
    ],
    starterNodes: [
      { id: 'n1', type: 'archNode', position: { x: 40, y: 140 }, data: { label: 'Client (Web / Mobile)', kind: 'client' } },
    ],
    starterEdges: [],
  },
  {
    id: 'sd-netflix',
    title: 'Design Netflix',
    category: 'Global Control Plane & Edge Delivery',
    difficulty: 'Hard',
    xpReward: 100,
    scaleTargets: ['260M subscribers', 'Multi-region active-active failover', '99.99% playback uptime'],
    requirements: [
      'Separate control plane (auth, catalog, billing) from data plane (video delivery).',
      'Regional chaos-resilient microservices with graceful degradation.',
      'Resume-watching state synced across devices.',
    ],
    expectedComponents: ['client', 'cdn', 'gateway', 'loadbalancer', 'appserver', 'cache', 'database', 'storage'],
    tradeoffsToConsider: [
      'Open Connect CDN appliances pre-positioned overnight during off-peak hours',
      'Circuit breakers falling back to generic trending catalog if personalization fails',
      'Multi-region Cassandra/DynamoDB replication for playback bookmarks',
    ],
    starterNodes: [
      { id: 'n1', type: 'archNode', position: { x: 40, y: 140 }, data: { label: 'Client (Web / Mobile)', kind: 'client' } },
    ],
    starterEdges: [],
  },
  {
    id: 'sd-uber',
    title: 'Design Uber',
    category: 'Geospatial Matching & Real-Time Telemetry',
    difficulty: 'Hard',
    xpReward: 100,
    scaleTargets: ['20M daily rides', 'Driver GPS ping every 4 seconds', 'Dispatch < 2s'],
    requirements: [
      'Ingest high-frequency driver location updates reliably.',
      'Match riders to nearby available drivers without double-booking.',
      'Calculate dynamic ETA and surge pricing per hex cell.',
    ],
    expectedComponents: ['client', 'gateway', 'loadbalancer', 'appserver', 'cache', 'queue', 'database'],
    tradeoffsToConsider: [
      'H3 / S2 spatial indexing in memory (Redis Geo) vs disk-based PostGIS',
      'Distributed locking / optimistic concurrency during driver offer acceptance',
      'Kafka telemetry ingestion for surge heatmaps and fraud detection',
    ],
    starterNodes: [
      { id: 'n1', type: 'archNode', position: { x: 40, y: 140 }, data: { label: 'Client (Web / Mobile)', kind: 'client' } },
    ],
    starterEdges: [],
  },
  {
    id: 'sd-food-delivery',
    title: 'Design a Food Delivery System',
    category: 'Order State Machine & Courier Dispatch',
    difficulty: 'Medium',
    xpReward: 100,
    scaleTargets: ['5M daily orders', '3-sided marketplace (Eater, Restaurant, Courier)', 'Live order ETA'],
    requirements: [
      'Browse menus with low latency and accurate item availability.',
      'Transactional checkout with idempotent payment processing.',
      'Real-time order lifecycle updates and courier batch dispatch.',
    ],
    expectedComponents: ['client', 'gateway', 'loadbalancer', 'appserver', 'cache', 'queue', 'database'],
    tradeoffsToConsider: [
      'Outbox pattern ensuring order creation and Kafka event emission stay atomic',
      'Separate read-optimized catalog search from strongly consistent order ledger',
      'Handling restaurant rejection and courier reassignment cleanly',
    ],
    starterNodes: [
      { id: 'n1', type: 'archNode', position: { x: 40, y: 140 }, data: { label: 'Client (Web / Mobile)', kind: 'client' } },
    ],
    starterEdges: [],
  },
];

export interface SecurityChallenge {
  id: string;
  title: string;
  topic: string;
  owaspRef: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  xpReward: number;
  scenario: string;
  vulnerableCode: string;
  secureCode: string;
  vulnerabilityOptions: string[];
  correctVulnerability: string;
  keyImpactTerms: string[];
  keyFixTerms: string[];
  preventionSummary: string;
}

export const SECURITY_CHALLENGES: SecurityChallenge[] = [
  {
    id: 'sec-sqli-login',
    title: 'Unparameterized Authentication Query',
    topic: 'SQL Injection',
    owaspRef: 'OWASP A03: Injection',
    difficulty: 'Easy',
    xpReward: 30,
    scenario:
      'An Express authentication handler constructs a raw SQL query by interpolating user-supplied credentials directly into a template string.',
    vulnerableCode: `app.post('/api/login', async (req, res) => {
  const { email, passwordHash } = req.body;
  const query = \`SELECT id, role FROM users WHERE email = '\${email}' AND password_hash = '\${passwordHash}'\`;
  const result = await pool.query(query);
  if (result.rows.length > 0) {
    return res.json({ authenticated: true, user: result.rows[0] });
  }
  return res.status(401).json({ error: 'Invalid credentials' });
});`,
    secureCode: `app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const result = await pool.query(
    'SELECT id, role, password_hash FROM users WHERE email = $1 LIMIT 1',
    [String(email)]
  );
  const user = result.rows[0];
  if (!user || !(await verifyScryptPassword(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  return res.json({ authenticated: true, user: { id: user.id, role: user.role } });
});`,
    vulnerabilityOptions: [
      'SQL Injection via String Interpolation',
      'Cross-Site Request Forgery (CSRF)',
      'Server-Side Request Forgery (SSRF)',
      'Insecure Deserialization',
    ],
    correctVulnerability: 'SQL Injection via String Interpolation',
    keyImpactTerms: ['bypass', 'authentication', 'dump', 'extract', 'unauthorized', 'database', 'sql'],
    keyFixTerms: ['parameterized', 'prepared', 'placeholder', '$1', 'bind', 'orm', 'drizzle'],
    preventionSummary:
      'Always use parameterized queries (`$1`, `$2`) or an ORM query builder, validate input types strictly, and verify password hashes with constant-time comparison.',
  },
  {
    id: 'sec-stored-xss',
    title: 'Unsafe HTML Rendering in Bio Preview',
    topic: 'XSS',
    owaspRef: 'OWASP A03: Cross-Site Scripting',
    difficulty: 'Easy',
    xpReward: 30,
    scenario:
      'A developer profile page renders user-submitted Markdown/bio content using `dangerouslySetInnerHTML` without sanitization.',
    vulnerableCode: `export function ProfileBio({ bioHtml }: { bioHtml: string }) {
  return (
    <section className="profile-bio">
      <h3>About Engineer</h3>
      <div dangerouslySetInnerHTML={{ __html: bioHtml }} />
    </section>
  );
}`,
    secureCode: `export function ProfileBio({ bioText }: { bioText: string }) {
  // React escapes text nodes automatically; if rich formatting is needed,
  // parse via a strict AST renderer or sanitize with DOMPurify allowlist.
  return (
    <section className="profile-bio">
      <h3>About Engineer</h3>
      <p className="whitespace-pre-wrap">{bioText}</p>
    </section>
  );
}`,
    vulnerabilityOptions: [
      'Stored Cross-Site Scripting (XSS)',
      'Broken Object Level Authorization (IDOR)',
      'Weak Cryptographic Storage',
      'Path Traversal',
    ],
    correctVulnerability: 'Stored Cross-Site Scripting (XSS)',
    keyImpactTerms: ['script', 'session', 'token', 'hijack', 'execute', 'browser', 'cookie', 'xss'],
    keyFixTerms: ['escape', 'sanitize', 'dompurify', 'text', 'csp', 'dangerouslysetinnerhtml'],
    preventionSummary:
      'Render untrusted text via safe JSX text bindings, sanitize rich HTML with a strict allowlist (DOMPurify), and deploy a restrictive Content-Security-Policy header.',
  },
  {
    id: 'sec-jwt-none',
    title: 'Unverified JWT Algorithm Confusion',
    topic: 'JWT',
    owaspRef: 'OWASP A07: Identification & Auth Failures',
    difficulty: 'Medium',
    xpReward: 30,
    scenario:
      'A microservice decodes bearer JWTs using `jwt.decode()` instead of cryptographic signature verification with an explicit algorithm allowlist.',
    vulnerableCode: `import jwt from 'jsonwebtoken';

export function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  const payload = jwt.decode(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = payload;
  next();
}`,
    secureCode: `import jwt from 'jsonwebtoken';

export function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, process.env.JWT_PUBLIC_KEY!, {
      algorithms: ['RS256'],
      issuer: 'https://auth.devforge.example',
    });
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token signature' });
  }
}`,
    vulnerabilityOptions: [
      'Missing JWT Signature Verification / Token Forgery',
      'SQL Injection',
      'Open Redirect',
      'Directory Listing Exposure',
    ],
    correctVulnerability: 'Missing JWT Signature Verification / Token Forgery',
    keyImpactTerms: ['forge', 'impersonate', 'admin', 'arbitrary', 'signature', 'bypass', 'privilege'],
    keyFixTerms: ['verify', 'signature', 'algorithms', 'rs256', 'public key', 'secret', 'issuer'],
    preventionSummary:
      'Never use `jwt.decode()` for authorization. Always call `jwt.verify()` with an explicit `algorithms` allowlist, pinned issuer/audience, and short expiration.',
  },
  {
    id: 'sec-idor-invoice',
    title: 'Broken Object Level Authorization on Invoices',
    topic: 'Authorization',
    owaspRef: 'OWASP API1:2023 BOLA / IDOR',
    difficulty: 'Medium',
    xpReward: 30,
    scenario:
      'An authenticated API fetches billing invoices purely by URL parameter `:invoiceId` without checking whether the invoice belongs to the caller.',
    vulnerableCode: `app.get('/api/invoices/:invoiceId', requireAuth, async (req, res) => {
  const invoice = await db.query.invoices.findFirst({
    where: eq(invoices.id, Number(req.params.invoiceId)),
  });
  if (!invoice) return res.status(404).json({ error: 'Not found' });
  res.json(invoice);
});`,
    secureCode: `app.get('/api/invoices/:invoiceId', requireAuth, async (req, res) => {
  const invoice = await db.query.invoices.findFirst({
    where: and(
      eq(invoices.id, Number(req.params.invoiceId)),
      eq(invoices.userId, req.user.id)
    ),
  });
  if (!invoice) return res.status(404).json({ error: 'Not found' });
  res.json(invoice);
});`,
    vulnerabilityOptions: [
      'Broken Object Level Authorization (IDOR / BOLA)',
      'Cross-Site Scripting (XSS)',
      'Buffer Overflow',
      'XML External Entity (XXE)',
    ],
    correctVulnerability: 'Broken Object Level Authorization (IDOR / BOLA)',
    keyImpactTerms: ['other users', 'enumerate', 'data leak', 'pii', 'unauthorized', 'access', 'invoice'],
    keyFixTerms: ['ownership', 'userid', 'scope', 'check', 'authorize', 'belong', 'where'],
    preventionSummary:
      'Enforce server-side resource ownership checks in every query (`AND user_id = authenticatedUserId`), and avoid relying on opaque IDs as a substitute for access control.',
  },
  {
    id: 'sec-password-hashing',
    title: 'Fast Unsalted MD5 Password Storage',
    topic: 'Password Security',
    owaspRef: 'OWASP A02: Cryptographic Failures',
    difficulty: 'Easy',
    xpReward: 30,
    scenario:
      'A registration endpoint stores user passwords using raw unsalted MD5 hashing.',
    vulnerableCode: `import crypto from 'crypto';

function hashPassword(plainPassword: string): string {
  return crypto.createHash('md5').update(plainPassword).digest('hex');
}`,
    secureCode: `import crypto from 'crypto';

function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return \`\${salt}:\${derivedKey}\`;
}`,
    vulnerabilityOptions: [
      'Weak & Unsalted Password Hashing (MD5)',
      'Cross-Site Request Forgery',
      'Command Injection',
      'Clickjacking',
    ],
    correctVulnerability: 'Weak & Unsalted Password Hashing (MD5)',
    keyImpactTerms: ['rainbow', 'brute', 'crack', 'collision', 'gpu', 'plaintext', 'compromise'],
    keyFixTerms: ['salt', 'scrypt', 'bcrypt', 'argon2', 'slow', 'kdf'],
    preventionSummary:
      'Use a memory-hard adaptive password hashing algorithm (Argon2id, scrypt, or bcrypt) with a unique per-user cryptographic salt and timing-safe verification.',
  },
  {
    id: 'sec-ssrf-webhook',
    title: 'Unvalidated Outbound Webhook Fetcher',
    topic: 'API Security',
    owaspRef: 'OWASP A10: SSRF',
    difficulty: 'Hard',
    xpReward: 30,
    scenario:
      'A developer tool lets users test webhook notifications by sending a POST request from the backend server to any URL provided in the request body.',
    vulnerableCode: `app.post('/api/webhooks/test', requireAuth, async (req, res) => {
  const { targetUrl } = req.body;
  const response = await fetch(targetUrl, {
    method: 'POST',
    body: JSON.stringify({ event: 'ping' }),
  });
  res.json({ status: response.status, preview: await response.text() });
});`,
    secureCode: `app.post('/api/webhooks/test', requireAuth, async (req, res) => {
  const url = new URL(req.body.targetUrl);
  if (url.protocol !== 'https:') return res.status(400).json({ error: 'HTTPS required' });
  const ips = await dns.promises.resolve4(url.hostname);
  if (ips.some(isPrivateOrLinkLocalIp)) {
    return res.status(403).json({ error: 'Blocked internal address' });
  }
  const response = await fetch(url.toString(), { method: 'POST', redirect: 'error' });
  res.json({ status: response.status });
});`,
    vulnerabilityOptions: [
      'Server-Side Request Forgery (SSRF)',
      'Reflected XSS',
      'Mass Assignment',
      'Race Condition',
    ],
    correctVulnerability: 'Server-Side Request Forgery (SSRF)',
    keyImpactTerms: ['metadata', '169.254', 'internal', 'localhost', 'private', 'cloud', 'credentials'],
    keyFixTerms: ['allowlist', 'private', 'ip', 'https', 'block', 'dns', 'redirect'],
    preventionSummary:
      'Restrict schemes to HTTPS, resolve DNS and reject loopback/private/link-local/metadata IPs (`169.254.169.254`, `10.0.0.0/8`), disable automatic redirects, and avoid echoing raw responses.',
  },
  {
    id: 'sec-csrf-transfer',
    title: 'State-Changing Endpoint Missing CSRF & Rate Limiting',
    topic: 'CSRF',
    owaspRef: 'OWASP A01 / API4',
    difficulty: 'Medium',
    xpReward: 30,
    scenario:
      'A cookie-authenticated funds transfer route accepts cross-origin form submissions without CSRF validation, SameSite cookie enforcement, or request throttling.',
    vulnerableCode: `app.post('/api/transfer', cookieAuth, async (req, res) => {
  const { toAccount, amount } = req.body;
  await executeTransfer(req.user.id, toAccount, Number(amount));
  res.json({ ok: true });
});`,
    secureCode: `app.post('/api/transfer', transferRateLimiter, cookieAuth, verifyCsrfAndOrigin, async (req, res) => {
  const { toAccount, amount } = validateTransferSchema(req.body);
  await executeAtomicTransfer(req.user.id, toAccount, amount);
  res.json({ ok: true });
});`,
    vulnerabilityOptions: [
      'Cross-Site Request Forgery (CSRF) & Missing Rate Limits',
      'SQL Injection',
      'Prototype Pollution',
      'DOM XSS',
    ],
    correctVulnerability: 'Cross-Site Request Forgery (CSRF) & Missing Rate Limits',
    keyImpactTerms: ['forged', 'unauthorized', 'transfer', 'cross-site', 'victim', 'abuse', 'flood'],
    keyFixTerms: ['csrf', 'origin', 'samesite', 'token', 'rate limit', 'header'],
    preventionSummary:
      'Protect cookie-authenticated mutations with anti-CSRF tokens or strict Origin/custom-header checks, set `SameSite` flags, and enforce per-account rate limiting.',
  },
];

export interface ProblemSolvingChallenge {
  id: string;
  title: string;
  category: 'Constraint Analysis' | 'Mathematical Reasoning' | 'Optimization' | 'Pattern Recognition' | 'Engineering Scenario';
  difficulty: 'Medium' | 'Hard';
  xpReward: number;
  prompt: string;
  constraints: string[];
  questionsToAddress: string[];
  referenceApproach: string;
  keyRubricPoints: string[];
}

export const PROBLEM_SOLVING_CHALLENGES: ProblemSolvingChallenge[] = [
  {
    id: 'ps-token-bucket',
    title: 'Designing a Fair Burst-Tolerant Rate Limiter',
    category: 'Engineering Scenario',
    difficulty: 'Medium',
    xpReward: 35,
    prompt:
      'Your public API allows 100 requests per minute per API key, but legitimate batch clients send 20 requests in the first 2 seconds and then remain quiet. A fixed-window counter recently caused a 2x traffic spike right at the minute boundary (e.g., 100 reqs at 00:59 and 100 reqs at 01:00). Propose an algorithm and explain how you would enforce it across 12 stateless API nodes.',
    constraints: [
      'Must support 50,000 requests/sec globally.',
      'Memory overhead per active API key must stay under 128 bytes.',
      'Boundary double-burst spikes must be prevented.',
    ],
    questionsToAddress: [
      'Which rate-limiting algorithm do you choose (Token Bucket, Sliding Window Log, or Sliding Window Counter) and why?',
      'How do you prevent race conditions when 12 nodes update the same key concurrently?',
      'What edge cases happen if Redis briefly becomes unreachable?',
    ],
    referenceApproach:
      'Use a Token Bucket (or Sliding Window Counter) stored in Redis with an atomic Lua script. Each key stores only `{tokens, lastRefillTs}` (~48 bytes), meeting the <128 byte cap. Refilling tokens continuously eliminates minute-boundary double bursts while bucket capacity (e.g., 25 tokens) permits controlled 2-second bursts. Running the check-refill-decrement inside a single Redis Lua script prevents multi-node race conditions. On Redis outage, define an explicit fail-open with local in-memory fallback limiter for public read tiers vs fail-closed for sensitive write/auth endpoints.',
    keyRubricPoints: ['token bucket or sliding window', 'redis atomic lua', 'memory bound', 'fail-open vs fail-closed'],
  },
  {
    id: 'ps-log-dedup',
    title: '10 Billion Event Deduplication Under 4 GB RAM',
    category: 'Constraint Analysis',
    difficulty: 'Hard',
    xpReward: 35,
    prompt:
      'A telemetry pipeline ingests 10 billion 16-byte UUID events per day and needs to drop duplicate event IDs within a 24-hour window. Each worker machine only has 4 GB of RAM available. Storing all 10B raw UUIDs in memory would require ~160 GB.',
    constraints: [
      '4 GB RAM ceiling per worker.',
      'Zero false negatives allowed (never drop a genuinely unseen event? Or evaluate exact vs probabilistic trade-offs).',
      'Sustained throughput of ~115,000 events/sec.',
    ],
    questionsToAddress: [
      'Why does a single in-memory hash set fail here?',
      'How can you combine partitioning (sharding) or Bloom filters + disk/LSM storage to guarantee exactness?',
      'What happens to false positive rates over 24 hours?',
    ],
    referenceApproach:
      'First clarify whether false positives (dropping a unique event) are acceptable. If exact deduplication is mandatory, partition the stream by `hash(eventId) % N` across N workers, or use a two-tier lookup: a rotating Bloom filter in RAM (~1.2 GB for 1B keys at 1% FP) fronts an SSD-backed LSM key-value store (RocksDB). If the Bloom filter returns "definitely not seen", pass immediately in O(1) without touching disk; only on a positive hit verify against RocksDB to eliminate false positives completely. Rotate time-bucketed filters hourly to bound 24h retention.',
    keyRubricPoints: ['bloom filter', 'false positive handling', 'disk/rocksdb or partitioning', 'time window rotation'],
  },
  {
    id: 'ps-egg-drop-sla',
    title: 'Minimizing Worst-Case Deployment Canary Rollbacks',
    category: 'Mathematical Reasoning',
    difficulty: 'Medium',
    xpReward: 35,
    prompt:
      'You have 100 sequential feature flags bundled in a release and suspect exactly one flag threshold causes latency regression when enabled above level `K`. You only have 2 staging environments that become corrupted for the rest of the day whenever a test triggers the regression. What is the minimum number of sequential test runs required in the worst case to pinpoint `K` with certainty?',
    constraints: [
      '100 discrete thresholds (1 to 100).',
      'At most 2 staging clusters can be broken.',
      'Optimize for minimum worst-case test count, not average.',
    ],
    questionsToAddress: [
      'Why does binary search fail with only 2 clusters?',
      'Derive the triangular-number step interval strategy.',
      'Compute the exact worst-case number of tests for N = 100.',
    ],
    referenceApproach:
      'Binary search risks breaking cluster #1 at 50, forcing 49 linear checks with cluster #2 (50 tests total). Instead, choose a decreasing step size `x, x-1, x-2, ..., 1` so that whether cluster #1 breaks early or late, total tests never exceed `x`. Solve `x(x + 1) / 2 >= 100`. For x = 13, 13*14/2 = 91 < 100. For x = 14, 14*15/2 = 105 >= 100. Test at thresholds 14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100. Worst-case guaranteed runs: 14.',
    keyRubricPoints: ['binary search fails', 'decreasing interval x, x-1', 'triangular inequality x(x+1)/2 >= 100', 'answer is 14'],
  },
  {
    id: 'ps-pipeline-bottleneck',
    title: 'Optimizing a Multi-Stage Build & Test Pipeline',
    category: 'Optimization',
    difficulty: 'Medium',
    xpReward: 35,
    prompt:
      'Your CI pipeline takes 28 minutes per pull request: 2m checkout/install, 4m TypeScript compile, 16m integration test suite (sequential), 4m Docker build, 2m security scan. Engineering wants PR feedback under 7 minutes without doubling cloud spend.',
    constraints: [
      'Total wall-clock time target < 7 minutes.',
      'Cost budget increase capped at <= 35%.',
      'Must preserve 100% test coverage on merge.',
    ],
    questionsToAddress: [
      'Which stages sit on the critical path and can be parallelized?',
      'How do caching and test sharding change total runtime vs compute minutes?',
      'What subtle flakiness or ordering bugs appear when parallelizing integration tests?',
    ],
    referenceApproach:
      'Identify the critical path: 16m sequential integration tests dominate 57% of runtime. Shard integration tests across 4 parallel workers (using timing-balanced test splitting) to drop wall-clock time from 16m to ~4m with almost zero extra compute-minute cost. Run Security Scan and TypeScript Compile in parallel after dependency cache restore (cutting install from 2m to 20s via content-addressed lockfile cache). Use Docker layer caching with BuildKit. Isolated DB schemas/containers per shard prevent cross-test state contamination. Total wall-clock time drops to ~5.5 minutes.',
    keyRubricPoints: ['critical path analysis', 'test sharding by duration', 'parallel stages + caching', 'database isolation for parallel tests'],
  },
];

export interface CsFundamentalChallenge {
  id: string;
  module: 'Operating Systems' | 'DBMS' | 'Computer Networks' | 'OOP' | 'Computer Architecture' | 'Concurrency';
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  xpReward: number;
  scenario: string;
  options: Array<{ id: string; label: string; rationale: string }>;
  correctOptionId: string;
  deepExplanation: string;
}

export const CS_FUNDAMENTALS_CHALLENGES: CsFundamentalChallenge[] = [
  {
    id: 'cs-dbms-isolation',
    module: 'DBMS',
    title: 'Preventing Lost Updates in Concurrent Inventory Checkout',
    difficulty: 'Medium',
    xpReward: 20,
    scenario:
      'Two concurrent checkout requests read `stock = 1` for the last concert ticket under PostgreSQL’s default `READ COMMITTED` isolation level, verify `stock > 0` in application memory, and both execute `UPDATE items SET stock = 0`. Both succeed and oversell the ticket. What is the cleanest, production-grade fix?',
    options: [
      { id: 'a', label: 'Use `SELECT ... FOR UPDATE` or an atomic conditional `UPDATE items SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock`', rationale: 'Acquires row-level lock / atomic check-and-update inside the DB engine.' },
      { id: 'b', label: 'Add an index on the `stock` column to make reads faster', rationale: 'Indexes speed up lookups but do not prevent concurrent read-modify-write races.' },
      { id: 'c', label: 'Switch isolation level to `READ UNCOMMITTED`', rationale: 'PostgreSQL treats READ UNCOMMITTED as READ COMMITTED and weaker isolation worsens anomalies.' },
      { id: 'd', label: 'Cache the stock value in Redis and skip database updates', rationale: 'Does not solve atomic contention unless using Redis Lua/DECR and introduces sync drift.' },
    ],
    correctOptionId: 'a',
    deepExplanation:
      'Under READ COMMITTED, plain SELECTs do not lock rows. Either an atomic conditional UPDATE (`WHERE stock > 0`) or pessimistic row locking (`SELECT ... FOR UPDATE` inside a transaction) serializes concurrent writers cleanly on the affected row without locking the whole table.',
  },
  {
    id: 'cs-dbms-index',
    module: 'DBMS',
    title: 'Composite B-Tree Index Column Ordering',
    difficulty: 'Medium',
    xpReward: 20,
    scenario:
      'You have a 50M-row `orders` table with a composite B-Tree index on `(status, created_at)`. Why does `WHERE created_at >= NOW() - INTERVAL \'7 days\'` perform a full sequential scan instead of using the index?',
    options: [
      { id: 'a', label: 'B-Tree composite indexes follow the leftmost prefix rule; without a predicate on `status`, `created_at` values are scattered across every status subtree.', rationale: 'Correctly identifies B-Tree lexicographical sort order.' },
      { id: 'b', label: 'PostgreSQL cannot index timestamp columns in B-Trees.', rationale: 'Timestamps are natively B-Tree indexable.' },
      { id: 'c', label: 'Range queries (`>=`) never use B-Tree indexes.', rationale: 'B-Trees excel at range queries when the column is the leading key or preceded by equality predicates.' },
      { id: 'd', label: 'Composite indexes only work with `ORDER BY` clauses.', rationale: 'Composite indexes serve WHERE filters, JOINs, and ORDER BY.' },
    ],
    correctOptionId: 'a',
    deepExplanation:
      'A composite B-Tree sorts rows first by `status`, and only sorts by `created_at` within identical `status` values. Queries filtering solely on the trailing column cannot jump directly to a contiguous leaf range unless `created_at` has its own index or leads the composite key.',
  },
  {
    id: 'cs-os-deadlock',
    module: 'Concurrency',
    title: 'Eliminating a Classic Two-Lock Deadlock',
    difficulty: 'Medium',
    xpReward: 20,
    scenario:
      'Worker A transfers $50 from Account 101 to Account 202 (locking 101 then 202). Simultaneously, Worker B transfers $30 from Account 202 to Account 101 (locking 202 then 101). Both workers hang forever. Which Coffman deadlock condition is easiest to break cleanly in application code?',
    options: [
      { id: 'a', label: 'Circular Wait — enforce a strict global lock acquisition order (always lock `min(fromId, toId)` before `max(fromId, toId)`).', rationale: 'Deterministic ordering makes cycles mathematically impossible.' },
      { id: 'b', label: 'Mutual Exclusion — allow both threads to mutate the same account balance simultaneously.', rationale: 'Removing mutual exclusion causes data corruption and lost updates.' },
      { id: 'c', label: 'Increase thread pool size to 10x.', rationale: 'More threads increase lock contention and deadlock frequency.' },
      { id: 'd', label: 'Disable transaction rollbacks on timeout.', rationale: 'Hides errors and leaves state inconsistent.' },
    ],
    correctOptionId: 'a',
    deepExplanation:
      'Deadlock requires all four Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Ordering lock acquisitions canonically by primary key (`minId` then `maxId`) eliminates Circular Wait with zero performance penalty.',
  },
  {
    id: 'cs-net-tcp',
    module: 'Computer Networks',
    title: 'Diagnosing High Tail Latency with TCP & HTTP/2',
    difficulty: 'Hard',
    xpReward: 20,
    scenario:
      'Mobile users on lossy 4G networks report staggered stalls across multiplexed API streams over HTTP/2, even though only one small image request dropped a packet. What is the root cause and modern transport solution?',
    options: [
      { id: 'a', label: 'TCP Head-of-Line (HoL) blocking stalls all HTTP/2 streams sharing the connection until the lost packet is retransmitted; HTTP/3 over QUIC (UDP) isolates packet loss per stream.', rationale: 'Accurately explains transport-layer HoL blocking and QUIC stream independence.' },
      { id: 'b', label: 'DNS caching expired during the TCP handshake.', rationale: 'DNS resolution happens before the connection is established.' },
      { id: 'c', label: 'TLS 1.3 prevents multiplexing over TCP.', rationale: 'TLS 1.3 supports HTTP/2 multiplexing and reduces handshake RTTs.' },
      { id: 'd', label: 'HTTP/2 forbids concurrent GET requests.', rationale: 'Multiplexing concurrent requests is HTTP/2’s primary feature.' },
    ],
    correctOptionId: 'a',
    deepExplanation:
      'While HTTP/2 solved application-layer HoL blocking, TCP delivers a single ordered byte stream to the OS kernel. A single lost segment stalls delivery for every multiplexed stream until retransmitted. QUIC runs over UDP with independent per-stream recovery.',
  },
  {
    id: 'cs-os-thrashing',
    module: 'Operating Systems',
    title: 'Virtual Memory Page Fault Spike & Thrashing',
    difficulty: 'Easy',
    xpReward: 20,
    scenario:
      'After deploying a memory-heavy analytics worker, Linux CPU utilization drops to 8% while disk I/O saturates at 100% and requests time out. `vmstat` shows thousands of major page faults per second (`si`/`so`). What is occurring?',
    options: [
      { id: 'a', label: 'Memory thrashing — the active working set exceeds physical RAM, causing the OS to spend almost all its time swapping pages to and from disk.', rationale: 'Classic signature: low CPU + saturated swap I/O + high major page faults.' },
      { id: 'b', label: 'CPU cache line false sharing across L1 cores.', rationale: 'False sharing keeps CPU utilization high, not near 8% with swap I/O saturation.' },
      { id: 'c', label: 'Zombie process accumulation in the process table.', rationale: 'Zombies consume PID slots, not swap bandwidth.' },
      { id: 'd', label: 'TCP TIME_WAIT port exhaustion.', rationale: 'Network socket exhaustion does not spike major page faults.' },
    ],
    correctOptionId: 'a',
    deepExplanation:
      'When aggregate working sets exceed physical RAM, the kernel continuously evicts pages that are needed milliseconds later. Fixing thrashing requires bounding worker concurrency/memory limits (`cgroup` limits) or adding RAM.',
  },
  {
    id: 'cs-arch-cache',
    module: 'Computer Architecture',
    title: 'Row-Major vs Column-Major Matrix Traversal Speed',
    difficulty: 'Medium',
    xpReward: 20,
    scenario:
      'Iterating through a 4096×4096 C/Rust 2D array row-by-row runs 7× faster than iterating column-by-column even though both execute the exact same number of additions. Why?',
    options: [
      { id: 'a', label: 'Spatial locality — row-major traversal reads contiguous memory addresses that fit into 64-byte CPU L1 cache lines and trigger hardware prefetchers.', rationale: 'Cache-line utilization drives the dramatic speedup.' },
      { id: 'b', label: 'Column loops disable branch prediction.', rationale: 'Both loops have identical predictable loop branches.' },
      { id: 'c', label: 'Column indexing invokes OS system calls.', rationale: 'Memory reads happen in user space unless page faults occur.' },
      { id: 'd', label: 'Compilers only unroll outer loops.', rationale: 'Loop interchange/unrolling doesn’t change memory layout without transformation.' },
    ],
    correctOptionId: 'a',
    deepExplanation:
      'CPUs fetch memory in 64-byte cache lines. Row-major iteration touches adjacent elements already loaded in L1 cache (~1ns), whereas striding across 4096 columns causes an L1/L2 cache miss (~100ns main RAM fetch) on nearly every element.',
  },
  {
    id: 'cs-oop-lsp',
    module: 'OOP',
    title: 'Liskov Substitution Principle in Payment Processors',
    difficulty: 'Easy',
    xpReward: 20,
    scenario:
      'A `PaymentGateway` interface defines `refund(txId)`. A new `CryptoGateway` subclass implements `PaymentGateway` but throws `UnsupportedOperationException` inside `refund()`. Which design principle is violated and how should you refactor?',
    options: [
      { id: 'a', label: 'Liskov Substitution & Interface Segregation — split `Chargeable` and `Refundable` interfaces so callers only invoke refunds on gateways that support them.', rationale: 'Prevents runtime surprises when substituting implementations.' },
      { id: 'b', label: 'Singleton Pattern — make CryptoGateway a global static class.', rationale: 'Global state worsens testability and does not fix interface mismatch.' },
      { id: 'c', label: 'Encapsulation — mark refund() private in the subclass.', rationale: 'Cannot weaken visibility of an interface contract.' },
      { id: 'd', label: 'DRY Principle — duplicate checkout code for each payment method.', rationale: 'Duplication does not solve contract design.' },
    ],
    correctOptionId: 'a',
    deepExplanation:
      'Subtypes must honor the behavioral contract expected by callers of their base type. Segregating `Chargeable` and `Refundable` lets the type system enforce capabilities at compile time rather than crashing at runtime.',
  },
];

export interface DebuggingChallenge {
  id: string;
  title: string;
  category: 'Algorithm Bug' | 'SQL Performance' | 'Concurrency & API' | 'Logical Off-by-One';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  xpReward: number;
  language: string;
  symptom: string;
  buggyCode: string;
  bugLineNumber: number;
  rootCauseOptions: string[];
  correctRootCause: string;
  fixedCode: string;
  explanation: string;
  requiredFixTokens: string[];
}

export const DEBUGGING_CHALLENGES: DebuggingChallenge[] = [
  {
    id: 'dbg-binary-search-loop',
    title: 'Infinite Loop in Binary Search',
    category: 'Algorithm Bug',
    difficulty: 'Easy',
    xpReward: 30,
    language: 'JavaScript',
    symptom: 'When searching for a target that does not exist in `[1, 3, 5, 7]`, the function hangs indefinitely and exhausts CPU.',
    buggyCode: `1 | function binarySearch(arr, target) {
2 |   let left = 0;
3 |   let right = arr.length - 1;
4 |   while (left <= right) {
5 |     const mid = Math.floor((left + right) / 2);
6 |     if (arr[mid] === target) return mid;
7 |     if (arr[mid] < target) left = mid;
8 |     else right = mid - 1;
9 |   }
10|   return -1;
11| }`,
    bugLineNumber: 7,
    rootCauseOptions: [
      'Line 7 sets `left = mid` instead of `left = mid + 1`, so when `left === right` and `arr[mid] < target`, the window never shrinks.',
      'Line 4 should use `while (left < right)` without changing line 7.',
      'Line 5 overflows 32-bit integers on 4-element arrays.',
      'Line 3 should initialize `right = arr.length`.',
    ],
    correctRootCause:
      'Line 7 sets `left = mid` instead of `left = mid + 1`, so when `left === right` and `arr[mid] < target`, the window never shrinks.',
    fixedCode: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
    explanation:
      'Since `arr[mid]` has already been checked and is strictly less than `target`, `mid` must be excluded from the remaining search interval via `left = mid + 1`.',
    requiredFixTokens: ['left = mid + 1'],
  },
  {
    id: 'dbg-race-transfer',
    title: 'Double-Spend Race Condition in Wallet Transfer',
    category: 'Concurrency & API',
    difficulty: 'Medium',
    xpReward: 30,
    language: 'TypeScript',
    symptom: 'Under load testing with two simultaneous $100 withdrawals on a $100 wallet, both API calls return 200 OK and the balance drops to -$100.',
    buggyCode: `1 | app.post('/api/withdraw', requireAuth, async (req, res) => {
2 |   const amount = Number(req.body.amount);
3 |   const [wallet] = await db.select().from(wallets).where(eq(wallets.userId, req.user.id));
4 |   if (!wallet || wallet.balance < amount) {
5 |     return res.status(400).json({ error: 'Insufficient balance' });
6 |   }
7 |   await db.update(wallets)
8 |     .set({ balance: wallet.balance - amount })
9 |     .where(eq(wallets.userId, req.user.id));
10|   return res.json({ ok: true });
11| });`,
    bugLineNumber: 7,
    rootCauseOptions: [
      'Check-then-act TOCTOU race across lines 3–9: both requests read `balance = 100` before either updates. Fix with a single atomic conditional UPDATE (`balance >= amount` and `balance = balance - amount`) or row lock.',
      'Line 2 should use `parseInt` instead of `Number`.',
      'Line 10 returns JSON before the HTTP headers flush.',
      'Line 4 uses `<` instead of `<=`.',
    ],
    correctRootCause:
      'Check-then-act TOCTOU race across lines 3–9: both requests read `balance = 100` before either updates. Fix with a single atomic conditional UPDATE (`balance >= amount` and `balance = balance - amount`) or row lock.',
    fixedCode: `app.post('/api/withdraw', requireAuth, async (req, res) => {
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }
  const updated = await db.update(wallets)
    .set({ balance: sql\`\${wallets.balance} - \${amount}\` })
    .where(and(eq(wallets.userId, req.user.id), gte(wallets.balance, amount)))
    .returning();
  if (updated.length === 0) {
    return res.status(400).json({ error: 'Insufficient balance' });
  }
  return res.json({ ok: true, balance: updated[0].balance });
});`,
    explanation:
      'Reading a balance into Node memory and computing `wallet.balance - amount` allows concurrent requests to overwrite each other. Combining the predicate (`balance >= amount`) and relative decrement inside one SQL statement makes the mutation atomic.',
    requiredFixTokens: ['gte', 'balance', 'returning'],
  },
  {
    id: 'dbg-sql-nplus1',
    title: 'N+1 Query Latency Explosion & Missing Aggregation',
    category: 'SQL Performance',
    difficulty: 'Medium',
    xpReward: 30,
    language: 'TypeScript + SQL',
    symptom: 'The `/api/courses` page executes 201 SQL queries for 200 courses and takes 4.2 seconds to render.',
    buggyCode: `1 | async function listCoursesWithCounts() {
2 |   const courses = await pool.query('SELECT id, title FROM courses LIMIT 200');
3 |   for (const course of courses.rows) {
4 |     const res = await pool.query(
5 |       'SELECT COUNT(*) FROM enrollments WHERE course_id = $1',
6 |       [course.id]
7 |     );
8 |     course.studentCount = Number(res.rows[0].count);
9 |   }
10|   return courses.rows;
11| }`,
    bugLineNumber: 4,
    rootCauseOptions: [
      'N+1 query anti-pattern inside the `for` loop (lines 3–9). Replace with a single `LEFT JOIN ... GROUP BY` query so PostgreSQL computes all counts in one round trip.',
      'Line 2 uses `LIMIT 200` without an `ORDER BY`.',
      'Line 8 casts `count` using `Number()` instead of `BigInt()`.',
      'PostgreSQL `COUNT(*)` locks the entire enrollments table.',
    ],
    correctRootCause:
      'N+1 query anti-pattern inside the `for` loop (lines 3–9). Replace with a single `LEFT JOIN ... GROUP BY` query so PostgreSQL computes all counts in one round trip.',
    fixedCode: `async function listCoursesWithCounts() {
  const { rows } = await pool.query(\`
    SELECT c.id, c.title, COUNT(e.id)::int AS "studentCount"
    FROM courses c
    LEFT JOIN enrollments e ON e.course_id = c.id
    GROUP BY c.id, c.title
    LIMIT 200
  \`);
  return rows;
}`,
    explanation:
      'Executing one SQL round-trip per parent row scales linearly in network latency. A single `LEFT JOIN` with `GROUP BY` (and an index on `enrollments(course_id)`) collapses 201 round trips into 1.',
    requiredFixTokens: ['LEFT JOIN', 'GROUP BY'],
  },
  {
    id: 'dbg-sliding-window-offbyone',
    title: 'Off-by-One Average in Fixed Sliding Window',
    category: 'Logical Off-by-One',
    difficulty: 'Easy',
    xpReward: 30,
    language: 'JavaScript',
    symptom: 'Computing rolling averages of window size `k = 3` over `[2, 4, 6, 8]` returns `[4, 6]` missing nothing, or returns `NaN` on the final iteration when `i === nums.length`.',
    buggyCode: `1 | function maxWindowSum(nums, k) {
2 |   let windowSum = 0;
3 |   for (let i = 0; i < k; i++) windowSum += nums[i];
4 |   let maxSum = windowSum;
5 |   for (let i = k; i <= nums.length; i++) {
6 |     windowSum += nums[i] - nums[i - k];
7 |     maxSum = Math.max(maxSum, windowSum);
8 |   }
9 |   return maxSum;
10| }`,
    bugLineNumber: 5,
    rootCauseOptions: [
      'Line 5 uses `i <= nums.length` instead of `i < nums.length`, accessing `nums[nums.length]` (`undefined`) and turning `windowSum` into `NaN`.',
      'Line 3 should start at `i = 1`.',
      'Line 6 subtracts `nums[i - k]` instead of `nums[i - k - 1]`.',
      'Line 4 should initialize `maxSum = 0` for negative arrays.',
    ],
    correctRootCause:
      'Line 5 uses `i <= nums.length` instead of `i < nums.length`, accessing `nums[nums.length]` (`undefined`) and turning `windowSum` into `NaN`.',
    fixedCode: `function maxWindowSum(nums, k) {
  let windowSum = 0;
  for (let i = 0; i < k; i++) windowSum += nums[i];
  let maxSum = windowSum;
  for (let i = k; i < nums.length; i++) {
    windowSum += nums[i] - nums[i - k];
    maxSum = Math.max(maxSum, windowSum);
  }
  return maxSum;
}`,
    explanation:
      'Valid 0-indexed array bounds end at `nums.length - 1`. Using `<=` reads `undefined`, and adding `undefined` to a number produces `NaN`, propagating through `Math.max`.',
    requiredFixTokens: ['i < nums.length'],
  },
];

export interface BossCheckpoint {
  id: string;
  title: string;
  prompt: string;
  taskHint: string;
  expectedConcepts: string[];
}

export interface BossBattle {
  id: string;
  title: string;
  subtitle: string;
  domain: string;
  difficulty: 'Boss Tier';
  xpReward: number;
  badgeName: string;
  story: string;
  requirements: string[];
  checkpoints: BossCheckpoint[];
}

export const BOSS_BATTLES: BossBattle[] = [
  {
    id: 'boss-instagram',
    title: 'Design a Scalable Instagram Architecture',
    subtitle: '500M DAU Media Pipeline & Celebrity Fan-Out',
    domain: 'System Design',
    difficulty: 'Boss Tier',
    xpReward: 200,
    badgeName: 'Scale Sovereign',
    story:
      'A global photo-sharing platform is experiencing 4-second feed timeouts whenever an athlete with 60M followers posts a reel. You have been brought in as Principal Architect to redesign ingestion, storage, and timeline generation.',
    requirements: [
      'Support 100M media uploads/day with multi-resolution thumbnails.',
      'Serve home feeds under 250ms p99 even during celebrity posting spikes.',
      'Ensure zero lost uploads and resilient regional CDN delivery.',
    ],
    checkpoints: [
      {
        id: 'cp-1',
        title: 'Checkpoint 1: Media Ingestion & Edge Delivery',
        prompt:
          'Explain how a mobile client uploads a 15MB photo/video without saturating your application servers, and how resized variants reach global viewers with low latency.',
        taskHint: 'Cover pre-signed object storage URLs, async transcoding queue, and CDN caching.',
        expectedConcepts: ['object storage', 'cdn', 'queue', 'pre-signed', 'async'],
      },
      {
        id: 'cp-2',
        title: 'Checkpoint 2: Solving the Celebrity Fan-Out Storm',
        prompt:
          'Pure fan-out-on-write crashes Redis when a 60M-follower user posts. Pure fan-out-on-read makes every home feed query join hundreds of followees. Design a hybrid feed strategy.',
        taskHint: 'Separate standard users (push to follower feed caches) from mega-accounts (pull & merge at read time).',
        expectedConcepts: ['hybrid', 'fan-out', 'cache', 'celebrity', 'merge'],
      },
      {
        id: 'cp-3',
        title: 'Checkpoint 3: Database Sharding & Hot-Key Defense',
        prompt:
          'How do you shard the `posts` and `likes` tables, and how do you stop viral posts from creating a hot database shard?',
        taskHint: 'Discuss shard key selection, write-buffering like counts via Redis/Kafka, and read replicas.',
        expectedConcepts: ['shard', 'partition', 'replica', 'buffer', 'cache'],
      },
    ],
  },
  {
    id: 'boss-banking-api',
    title: 'Secure a Vulnerable Banking API',
    subtitle: 'Zero-Trust Hardening Under Active Threat',
    domain: 'Cybersecurity',
    difficulty: 'Boss Tier',
    xpReward: 200,
    badgeName: 'Vault Defender',
    story:
      'A fintech security audit uncovered three critical findings across a core retail banking API: token forgery risk, cross-account IDOR on statements, and race-condition double withdrawals. Harden every layer before launch.',
    requirements: [
      'Eliminate authentication bypass and enforce strict token validation.',
      'Prevent horizontal privilege escalation across customer accounts.',
      'Guarantee atomic ledger transfers with idempotency and audit trails.',
    ],
    checkpoints: [
      {
        id: 'cp-1',
        title: 'Checkpoint 1: Authentication & Session Hardening',
        prompt:
          'Specify how access tokens, refresh tokens, MFA, and brute-force rate limits should be enforced on `/api/auth/*` and `/api/transfers`.',
        taskHint: 'Include RS256/verified JWTs, short TTLs, HttpOnly/Secure cookies or Bearer headers, and rate limits.',
        expectedConcepts: ['verify', 'rate limit', 'token', 'expiry', 'mfa'],
      },
      {
        id: 'cp-2',
        title: 'Checkpoint 2: Object-Level Authorization & SQL Safety',
        prompt:
          'How do you structurally prevent IDOR on `/api/accounts/:id/statements` and SQL injection on transaction search filters?',
        taskHint: 'Scope SQL queries with authenticated user ownership and parameterized bindings.',
        expectedConcepts: ['ownership', 'parameterized', 'userid', 'authorization', 'validate'],
      },
      {
        id: 'cp-3',
        title: 'Checkpoint 3: Atomic Ledger & Idempotent Transfers',
        prompt:
          'Prevent double-spend race conditions and duplicate network retries on wire transfers.',
        taskHint: 'Mention database transactions, idempotency keys, and canonical lock ordering (`minId`, `maxId`).',
        expectedConcepts: ['transaction', 'idempotency', 'lock', 'atomic', 'audit'],
      },
    ],
  },
  {
    id: 'boss-distributed-debug',
    title: 'Debug a Distributed Microservices Outage',
    subtitle: 'Cascading Retries, Queue Lag & Memory Leaks',
    domain: 'Debugging & SRE',
    difficulty: 'Boss Tier',
    xpReward: 200,
    badgeName: 'Incident Commander',
    story:
      'At peak checkout traffic, the Payments service latency jumped from 80ms to 12s, causing the Orders API to retry aggressively and take down the entire cluster in a retry storm.',
    requirements: [
      'Diagnose why a minor downstream slowdown cascaded globally.',
      'Stabilize traffic with bounded timeouts, jittered backoff, and circuit breakers.',
      'Establish observability and post-mortem guardrails.',
    ],
    checkpoints: [
      {
        id: 'cp-1',
        title: 'Checkpoint 1: Root-Cause Triage',
        prompt:
          'Given rising DB connection wait times and 5x upstream request amplification, explain the feedback loop turning a slowdown into a full outage.',
        taskHint: 'Connect connection pool exhaustion, missing timeouts, and synchronized retry storms.',
        expectedConcepts: ['retry', 'pool', 'timeout', 'amplification', 'cascade'],
      },
      {
        id: 'cp-2',
        title: 'Checkpoint 2: Resilience Controls',
        prompt:
          'Specify exact resilience patterns (circuit breakers, bulkheads, exponential backoff with jitter, load shedding) to isolate Orders from Payments.',
        taskHint: 'Detail bounded retries, jitter, circuit breaker open/half-open states, and queue decoupling.',
        expectedConcepts: ['circuit breaker', 'jitter', 'backoff', 'bulkhead', 'timeout'],
      },
      {
        id: 'cp-3',
        title: 'Checkpoint 3: Observability & Verification',
        prompt:
          'What distributed tracing, golden signals, and chaos tests verify this outage cannot recur?',
        taskHint: 'Mention OpenTelemetry trace IDs, p99 latency alerts, saturation metrics, and fault injection.',
        expectedConcepts: ['trace', 'p99', 'metrics', 'alert', 'chaos'],
      },
    ],
  },
  {
    id: 'boss-food-delivery',
    title: 'Build a Real-Time Food Delivery Architecture',
    subtitle: '3-Sided Dispatch & Sub-Second Tracking',
    domain: 'System Design',
    difficulty: 'Boss Tier',
    xpReward: 200,
    badgeName: 'Dispatch Architect',
    story:
      'Lunch rush hits 40,000 concurrent orders across 12 cities. Couriers are receiving stale assignments while eaters see frozen delivery maps.',
    requirements: [
      'Maintain real-time geospatial positions for 100,000 active couriers.',
      'Guarantee exactly-once courier assignment and clean state transitions.',
      'Stream live ETA updates to eater apps without polling the primary DB.',
    ],
    checkpoints: [
      {
        id: 'cp-1',
        title: 'Checkpoint 1: Geospatial Tracking Ingestion',
        prompt: 'Design the ingestion pipeline for courier GPS pings every 5 seconds and spatial proximity queries.',
        taskHint: 'Discuss WebSocket/UDP ingestion, Redis Geo / H3 spatial cells, and TTL expiry for offline drivers.',
        expectedConcepts: ['geo', 'redis', 'h3', 'location', 'stream'],
      },
      {
        id: 'cp-2',
        title: 'Checkpoint 2: Order State Machine & Atomic Dispatch',
        prompt: 'How do you guarantee two couriers cannot accept the same order and state transitions never skip steps?',
        taskHint: 'Optimistic locking / distributed locks, transactional outbox, and idempotent state machine.',
        expectedConcepts: ['state', 'lock', 'atomic', 'outbox', 'queue'],
      },
      {
        id: 'cp-3',
        title: 'Checkpoint 3: Live Customer Updates & Surge Handling',
        prompt: 'How do eaters receive live map updates and how does the platform throttle orders when a zone is saturated?',
        taskHint: 'Pub/Sub fan-out to WebSockets/SSE, dynamic delivery fees, and backpressure.',
        expectedConcepts: ['websocket', 'pubsub', 'throttle', 'cache', 'eta'],
      },
    ],
  },
  {
    id: 'boss-slow-database',
    title: 'Optimize a Slow Production PostgreSQL System',
    subtitle: 'Query Plans, Indexing, Partitioning & Pooling',
    domain: 'DBMS & Performance',
    difficulty: 'Boss Tier',
    xpReward: 200,
    badgeName: 'Query Optimizer',
    story:
      'A multi-tenant SaaS PostgreSQL database hit 95% CPU with 1.8B rows in `events`, 800 idle connections from serverless functions, and analytics queries locking transactional writes.',
    requirements: [
      'Cut p99 query latency from 6.4s down to < 80ms.',
      'Eliminate connection overhead and write contention.',
      'Plan sustainable table growth over the next 3 years.',
    ],
    checkpoints: [
      {
        id: 'cp-1',
        title: 'Checkpoint 1: EXPLAIN ANALYZE & Indexing Strategy',
        prompt:
          'How do you diagnose slow queries with `EXPLAIN (ANALYZE, BUFFERS)` and choose composite/partial indexes without killing write throughput?',
        taskHint: 'Cover sequential vs index scans, leftmost prefix, covering indexes (`INCLUDE`), and index bloat.',
        expectedConcepts: ['explain', 'index', 'composite', 'scan', 'write'],
      },
      {
        id: 'cp-2',
        title: 'Checkpoint 2: Table Partitioning & Read/Write Separation',
        prompt:
          'How should you partition the 1.8B-row `events` table and isolate heavy analytics dashboards from OLTP checkout writes?',
        taskHint: 'Time-range partitioning by month/week, partition pruning, and dedicated read replicas / OLAP store.',
        expectedConcepts: ['partition', 'replica', 'pruning', 'olap', 'retention'],
      },
      {
        id: 'cp-3',
        title: 'Checkpoint 3: Connection Pooling & Vacuum Hygiene',
        prompt:
          'Resolve the 800-connection storm and prevent table bloat / transaction ID wraparound.',
        taskHint: 'PgBouncer transaction-mode pooling, bounded app pools, and autovacuum tuning.',
        expectedConcepts: ['pool', 'pgbouncer', 'vacuum', 'bloat', 'connection'],
      },
    ],
  },
];
