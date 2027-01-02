// Shared content for every variation. Paths are site-root absolute.
// Single source of content for the home page (/index.html) and every variation; classic.html keeps its own copy.
window.SITE = {
  name: 'James Ponwith',
  title: 'Principal Software Engineer',
  location: 'NYC',
  tagline: 'I design and build resiliency systems for real-time payments, then experiment on the side with ML, analytics, and projects rooted in sport and motion.',
  email: 'jamesponwith@gmail.com',
  github: 'https://github.com/jamesponwith',
  linkedin: 'https://www.linkedin.com/in/james-ponwith/',
  resume: '/assets/Resume/Resume_James_Ponwith.pdf',
  portrait: '/assets/img/JandE.JPEG',
  about: [
    "I grew up playing competitive tennis, then studied computer science and finance at the University of San Diego. Now I work where the two meet: keeping card payments running when something breaks.",
    "I like systems that fail in small, predictable ways and recover before anyone notices. At work that's mostly Go on AWS and Kubernetes.",
    "Outside work I build with coding agents, mostly Claude Code and OpenCode. They run on my own machines through phux, which I build with phall. Sessions stay alive and organized on the host, and I can pick them up from any screen, so a remote computer feels like the one in front of me."
  ],
  stack: ['Go', 'Python', 'Rust', 'AWS (ECS, Route 53, DynamoDB, CloudWatch)', 'Kubernetes', 'Terraform', 'New Relic'],
  stats: [
    { value: '$780B', label: 'card auth volume protected' },
    { value: '~1 min', label: 'MTTR, down 95%' },
    { value: '0', label: 'Sev-3+ incidents in a year' },
    { value: '20+', label: 'services shielded' }
  ],
  // tags: tech | finance | sport. media: {type: 'img'|'video', src, poster?} or null (use term instead).
  projects: [
    {
      id: 'resiliency', featured: true, title: 'Resiliency Engine', subtitle: 'Card Authorizations · Capital One',
      kind: 'Production System', tags: ['tech', 'finance'], year: 2025,
      blurb: 'Highly concurrent Go engine that auto-detects failures across multi-tenant ECS clusters and routes live traffic to healthy cells — protecting card authorization systems processing $780B.',
      bullets: ['Cut MTTR 95% to ~1 minute; protects $4M+ net income/yr.', 'Zero Sev-3+ incidents across 20+ shielded services over the past year.', 'Primary architect and technical owner; serves 8 tenant apps and 15+ teams across 3 orgs.', 'Cross-region coordination via DynamoDB conditional writes and a fenced regional-authority lease protocol.'],
      stack: ['Go', 'AWS ECS', 'Route 53', 'DynamoDB', 'New Relic'],
      term: ['$ tail -f resiliency-engine.log', '14:02:11 e1b p99 breach — degraded', '14:02:14 quorum 3/3 · mode=action', '14:02:15 route53: e1b → e1a, e1c', '14:02:16 0 auths dropped', '14:03:12 e1b healthy — restored'],
      media: null, links: []
    },
    {
      id: 'phux', title: 'Phux', subtitle: 'Terminal multiplexer for agents',
      kind: 'Agent Infrastructure', tags: ['tech'], year: 2026,
      blurb: 'A terminal multiplexer for coding agents, built with phall. A background server keeps shells running and tracks whether each agent pane is working, idle or waiting on you; the terminal UI, desktop app, browser, phone and headless scripts attach to the same live sessions, and everything the UI does is also a CLI command with JSON output and an MCP tool.',
      stack: ['Rust', 'libghostty', 'QUIC', 'WebAssembly', 'MCP'],
      media: { type: 'img', src: '/assets/demos/phux-demo.gif' },
      links: [{ label: 'Live', href: 'https://phux.sh/' }, { label: 'GitHub', href: 'https://github.com/no-phux/phux' }]
    },
    {
      id: 'ramp-graph', title: 'ramp-graph', subtitle: 'Graph database in Rust',
      kind: 'Database · Systems', tags: ['tech'], year: 2026,
      blurb: "A Rust rewrite of the NSA's LemonGraph: a log-structured, transactional graph DB on LMDB that can query the graph as it stood at any point in its history. 5.2–7.7× faster inserts and 14–17× faster lookups and queries than upstream on a 1M-node graph, and ahead of LadybugDB on every query benchmarked, at 1 and 8 threads.",
      stack: ['Rust', 'LMDB', 'LGQL', 'axum'],
      media: { type: 'img', src: '/assets/img/ramp-graph.jpg' },
      links: [{ label: 'Writeup', href: '/ramp-graph.html' }, { label: 'GitHub', href: 'https://github.com/jamesponwith/ramp-graph' }]
    },
    {
      id: 'llm-router', title: 'LLM Resiliency Router', subtitle: 'Failover for AI serving',
      kind: 'AI Infrastructure', tags: ['tech'], year: 2026,
      blurb: 'OpenAI-compatible Go proxy that keeps LLM traffic flowing through provider outages — health cells with ejection and half-open probes, priority failover when a provider dies mid-traffic, a quality canary that ejects providers returning 200 OK garbage, and opt-in hedging for streams that stall before the first token. Ships in learn mode, logging every decision before it acts; zero client-visible errors in the recorded failover demo.',
      stack: ['Go', 'OpenAI-compatible', 'Chaos harness'],
      media: { type: 'img', src: '/assets/demos/llm-router-demo.gif' },
      links: [{ label: 'GitHub', href: 'https://github.com/jamesponwith/llm-resiliency-router' }, { label: 'Writeup', href: '/llm-router-lessons.html' }, { label: 'How it was built', href: '/flywheel-writeup.html' }, { label: 'DORA', href: '/dora.html' }]
    },
    {
      id: 'saga', title: 'card-auth-saga', subtitle: 'Card authorization as a Temporal saga',
      kind: 'Payments & Workflows', tags: ['tech', 'finance'], year: 2026,
      blurb: 'A card issuer backend in Go on Temporal: authorize, hold, capture or release, plus clearing files, statements, disputes, subscriptions and card replacement. Every money movement posts to a double-entry ledger that always sums to zero; idempotency keys mean retries never double-post. Twenty failure drills against a real Temporal server (worker killed mid-hold, duplicate signals, a MySQL outage, a late timeout reversal) each assert exact balances, and a nightly audit checks the whole ledger sums to zero.',
      stack: ['Go', 'Temporal', 'MySQL', 'Double-entry ledger'],
      media: { type: 'img', src: '/assets/demos/card-auth-saga-demo.gif' },
      links: [{ label: 'Case study', href: '/card-auth-saga.html' }, { label: 'GitHub', href: 'https://github.com/jamesponwith/card-auth-saga' }]
    },
    {
      id: 'brax', title: 'Brax Tennis RL', subtitle: 'Teaching an agent to play tennis',
      kind: 'Reinforcement Learning', tags: ['tech', 'sport'], year: 2026,
      blurb: "PPO agent in Google's JAX physics engine: 95.2% interception, 71.7% of serves returned over the net, and self-play rallies that grow from 1.77 to ~1.95 net crossings across two generations — reward hacks and all. The clip is a highlight reel: the three longest rallies from 1,000 serves.",
      stack: ['JAX', 'Brax / MJX', 'PPO', 'Self-play'],
      media: { type: 'video', src: '/assets/demos/brax-tennis-phase3.mp4', poster: '/assets/demos/brax-tennis-phase3-poster.jpg' },
      links: [{ label: 'Writeup', href: '/tennis-part1.html' }, { label: 'GitHub', href: 'https://github.com/jamesponwith/brax-tennis-rl' }]
    },
    {
      id: 'court-finder', title: 'Court Finder', subtitle: 'Every public court in the US',
      kind: 'Web App', tags: ['tech', 'sport'], year: 2026,
      blurb: 'Mobile-first map of 39,534 public tennis and pickleball facilities across 50 states + DC: clustered markers, near-me search, surface and lighting filters, likely backyard courts hidden. Data from OpenStreetMap and NYC Parks served as static JSON.',
      stack: ['React', 'TypeScript', 'Leaflet'],
      media: { type: 'video', src: '/assets/demos/court-finder-demo.mp4', poster: '/assets/demos/court-finder-demo-poster.jpg' },
      links: [{ label: 'Find a court', href: 'https://jamesponwith.com/court-finder/' }, { label: 'GitHub', href: 'https://github.com/jamesponwith/court-finder' }]
    },
    {
      id: 'aat-ios', title: 'All About Tennis — iOS', subtitle: 'Shipped solo to the App Store',
      kind: 'Mobile App', tags: ['tech', 'sport', 'finance'], year: 2026,
      blurb: 'Native app for a family tennis shop: live Shopify storefront with Apple Pay, stringing orders with a push when the racquet is ready, back-in-stock and class-cancellation alerts, the academy class schedule, a map of every US tennis and pickleball court, and a mic-based shot counter.',
      stack: ['React Native', 'Expo', 'Shopify', 'Supabase'],
      media: { type: 'img', src: '/assets/img/aat-mobile.jpg' },
      links: [{ label: 'App Store', href: 'https://apps.apple.com/us/app/id6801365777' }, { label: 'Shop site', href: 'https://allabouttennis.com/' }]
    },
    {
      id: 'k8s', title: 'Kubernetes Platform', subtitle: 'Mission-critical payments',
      kind: 'Platform & SRE', tags: ['tech', 'finance'], year: 2024,
      blurb: "Ownership of Kubernetes infrastructure for Capital One's mission-critical payment processing: cluster operations, reliability, and deployment workflows across environments.",
      stack: ['Kubernetes', 'Terraform', 'ArgoCD', 'Jenkins', 'OTEL'],
      term: ['$ kubectl get pods -n payments', 'auth-proc-0     2/2  Running', 'auth-proc-1     2/2  Running', 'ledger-sync-7f  2/2  Running', 'rollout-canary  1/1  Running'],
      media: null, links: []
    },
    {
      id: 'recsys', title: 'Music RecSys Ecosystem', subtitle: 'Spotify Million Playlist Dataset',
      kind: 'Recommender Systems', tags: ['tech'], year: 2026,
      blurb: 'Five apps, each answering a question the last raised: NL playlist generation, an audio cold-start model killed at its own gate, sequence-aware continuation, an exposure audit, and a feedback-loop simulation that inverted its own hypothesis. 43.6% of exposure goes to 1% of artists and no amount of re-ranking fixes it; playlist order alone cuts Clicks 13.7% on average.',
      stack: ['Python', 'scikit-learn', 'RRF · MMR'],
      term: ['$ cadence play "chill acoustic, rainy sunday"', '1  Ray Charles   acoustic 0.66', '2  Iron & Wine   6B→7B harmonic', '3  Diana Krall   7B→7B harmonic', '20 tracks · 79.9 min'],
      media: null, links: [{ label: 'GitHub', href: 'https://github.com/jamesponwith/spotify-recsys-ecosystem' }]
    },
    {
      id: 'rocketlab', title: 'RocketLab', subtitle: 'Rocket engine design platform',
      kind: 'Simulation', tags: ['tech'], year: 2026,
      blurb: 'Liquid rocket engine simulator in the browser: equilibrium chemistry, regen cooling, turbopump power balance, aerospikes and RDEs. Within 1.8% on Isp against six flight engines, from RS-25 to Raptor 2.',
      stack: ['Python', 'Pyodide', 'Thermochemistry'],
      media: { type: 'img', src: '/assets/demos/rocketlab-demo.gif' },
      links: [{ label: 'Case study', href: '/rocketlab.html' }, { label: 'Launch', href: 'https://jamesponwith.com/rocketlab/' }]
    },
    {
      id: 'aegis', title: 'AEGIS', subtitle: 'Drone-swarm protective dome',
      kind: 'Simulation', tags: ['tech'], year: 2026,
      blurb: 'A swarm holds a hemispherical shell and intercepts inbound threats: IMM trackers on noisy radar, Hungarian assignment, self-healing shell. 448/448 hostiles captured across a 16-seed sweep, one drone per capture.',
      stack: ['Python', 'IMM tracking', 'Hungarian', 'Three.js'],
      media: { type: 'video', src: '/assets/demos/drone-dome-demo.mp4', poster: '/assets/demos/drone-dome-demo-poster.jpg' },
      links: [{ label: 'Case study', href: '/aegis.html' }, { label: 'Replays', href: 'https://jamesponwith.com/drone-dome/' }, { label: 'GitHub', href: 'https://github.com/jamesponwith/drone-dome' }]
    },
    {
      id: 'strata', title: 'Strata', subtitle: 'Earth, layer by layer',
      kind: '3D Visualization', tags: ['tech'], year: 2026,
      blurb: 'Interactive 3D cutaway of 13 layers of the Earth, from inner core to exosphere. Probe temperature, pressure and density at any depth on a simplified PREM model, or trigger an earthquake and watch P- and S-wave rays refract through the interior, the shadow zones falling out of Snell\'s law rather than drawn by hand.',
      stack: ['Three.js', 'GLSL', 'Seismic ray tracing'],
      media: { type: 'video', src: '/assets/demos/strata-demo.mp4', poster: '/assets/demos/strata-demo-poster.jpg' },
      links: [{ label: 'Journey', href: 'https://jamesponwith.com/world-layers/' }, { label: 'GitHub', href: 'https://github.com/jamesponwith/world-layers' }]
    },
    {
      id: 'f1', title: 'Power Unit Forge', subtitle: 'F1 engine design lab',
      kind: 'Simulation', tags: ['tech', 'sport'], year: 2026,
      blurb: 'Holographic workbench for a 1.6 L V6 turbo hybrid under 2014–25, 2026 or unlimited rules. Tune compression, boost and ERS; a simplified physics model answers with knock margin, fuel flow, temperatures and lap time, and an optimizer searches for the fastest legal, reliable design.',
      stack: ['Three.js', 'Engine physics', 'Web Audio'],
      media: { type: 'video', src: '/assets/demos/f1-sim-demo.mp4', poster: '/assets/demos/f1-sim-demo-poster.jpg' },
      links: [{ label: 'Build an engine', href: 'https://jamesponwith.com/f1-sim/' }, { label: 'GitHub', href: 'https://github.com/jamesponwith/f1-sim' }]
    },
    {
      id: 'theory', title: 'Theory Simulations', subtitle: '53 live models of big ideas',
      kind: 'Interactive Science', tags: ['tech'], year: 2025,
      blurb: "A browser atlas of live physics, math and biology: double-slit interference, Bell's theorem, the three-body problem, Hawking radiation, Turing patterns, quantum error correction and more. Each panel states its equation and assumptions.",
      stack: ['JavaScript', 'Canvas', 'Physics'],
      media: { type: 'video', src: '/assets/demos/theory-simulations-demo.mp4', poster: '/assets/demos/theory-simulations-demo-poster.jpg' },
      links: [{ label: 'Launch', href: '/theory-simulations/' }]
    },
    {
      id: 'qualcomm', title: 'Hardware Validation Pipelines', subtitle: 'Qualcomm · 5G modems',
      kind: 'CI/CD & Validation', tags: ['tech'], year: 2021,
      blurb: 'Validated 5G/4G/3G modem subsystems on an FPGA farm — 3 timing and power bugs caught pre-tape-out, 7 production SoCs shipped, triage time cut 90%.',
      stack: ['Python', 'Trace32', 'Jenkins', 'Splunk'],
      term: ['jenkins@farm validate --target 5g-nr', 'flash bitstream ........ ok', 'boot modem subsystem ... ok', 'timing checks .......... 412/412 pass', 'power rails ............ 1 warn → triage'],
      media: null, links: []
    },
    {
      id: 'posenet', title: 'PoseNet', subtitle: 'In-browser pose estimation',
      kind: 'Motion & Web ML', tags: ['tech', 'sport'], year: 2019,
      blurb: 'Pose estimation in the browser with TensorFlow.js PoseNet: run it on a tennis backhand or your own webcam, entirely on-device.',
      stack: ['JavaScript', 'TensorFlow.js'],
      media: { type: 'video', src: '/assets/img/posenetgif.mp4', poster: '/assets/img/posenetgif-poster.jpg' },
      links: [{ label: 'Demo', href: '/posenetdemo.html' }]
    },
    {
      id: 'tello', title: 'Tello Drone', subtitle: 'Face tracking & YOLO detection',
      kind: 'Computer Vision', tags: ['tech', 'sport'], year: 2019,
      blurb: 'USD senior research project on a DJI Tello, then a new programmable consumer drone. Two modes, switched from a PS4 controller: OpenCV face tracking that steers the drone to follow a face, and live YOLOv3-tiny object detection on its video feed.',
      stack: ['Go', 'Python', 'OpenCV', 'YOLO'],
      media: { type: 'img', src: '/assets/img/SeniorProject.jpg' },
      links: [{ label: 'Writeup', href: '/SeniorProject.html' }]
    }
  ]
};
