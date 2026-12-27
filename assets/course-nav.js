/* Shared Course Navigation Tree — rendered into #courseSidebar on every redesigned page.
 * Existing phases stay linked seamlessly while phases migrate one-by-one into redesign/.
 */
(() => {
  const PHASES = [
    {
      group: 'Foundations',
      items: [
        {
          id: 'p0', num: '0', title: 'How the Internet Talks', open: true,
          lessons: [
            { id: '01', label: '0.1 Client, server & network', href: '0-1-client-server.html' },
            { id: '02', label: '0.2 IP addresses & ports', href: '0-2-ip-and-ports.html' },
            { id: '03', label: '0.3 DNS: internet phonebook', href: '0-3-dns.html' },
            { id: '04', label: '0.4 Packets, TCP vs. UDP', href: '0-4-tcp-vs-udp.html' },
            { id: '05', label: '0.5 HTTP & HTTPS basics', href: '0-5-http-and-https.html' },
            { id: '06', label: '0.6 Opening a website', href: '0-6-opening-a-website.html' },
            { id: '07', label: '0.7 Latency vs. bandwidth', href: '0-7-latency-vs-bandwidth.html' },
            { id: '08', label: '0.8 APIs, JSON & REST', href: '0-8-apis-json-rest.html' },
            { id: '0mp', label: 'Mini project: Quote API', href: '0-mp-quote-api.html' },
          ]
        },
        {
          id: 'p1', num: '1', title: 'Single Server Well',
          lessons: [
            { id: '11', label: '1.1 CPU, RAM, disk & net', href: '1-1-inside-a-server.html' },
            { id: '12', label: '1.2 Web & reverse proxies', href: '1-2-reverse-proxy.html' },
            { id: '13', label: '1.3 Threads & pools (Java)', href: '1-3-processes-threads.html' },
            { id: '14', label: '1.4 Sync vs. async work', href: '1-4-sync-vs-async.html' },
            { id: '15', label: '1.5 Databases 101 & SQL', href: '1-5-databases-101.html' },
            { id: '16', label: '1.6 Vertical scaling limits', href: '1-6-vertical-scaling.html' },
            { id: '17', label: '1.7 Logs, metrics & health', href: '1-7-logs-metrics-health.html' },
            { id: '1mp', label: 'Mini project: Expense tracker', href: '1-mp-expense-tracker.html' },
          ]
        },
        {
          id: 'p2', num: '2', title: 'LLD Foundations (Java)',
          lessons: [
            { id: '21', label: '2.1 LLD vs. HLD', href: '2-1-lld-vs-hld.html' },
            { id: '22', label: '2.2 OOP for System Design', href: '2-2-oop-for-system-design.html' },
            { id: '23', label: '2.3 UML Class & Sequence', href: '2-3-uml-diagrams.html' },
            { id: '24', label: '2.4 The 5 SOLID principles', href: '2-4-solid-principles.html' },
            { id: '25', label: '2.5 Clean code & immutability', href: '2-5-clean-code-immutability.html' },
            { id: '26', label: '2.6 Creational patterns', href: '2-6-creational-patterns.html' },
            { id: '27', label: '2.7 Structural patterns', href: '2-7-structural-patterns.html' },
            { id: '28', label: '2.8 Strategy & Observer', href: '2-8-strategy-observer.html' },
            { id: '29', label: '2.9 State & Command', href: '2-9-state-command.html' },
            { id: '210', label: '2.10 Chain of Responsibility', href: '2-10-chain-of-responsibility.html' },
            { id: '2mp', label: 'Mini project: Parking lot', href: '2-mp-parking-lot.html' },
          ]
        },
      ]
    },
    {
      group: 'Scaling & Data',
      items: [
        {
          id: 'p3', num: '3', title: 'Horizontal Scaling & Cache',
          lessons: [
            { id: '31', label: '3.1 Horizontal vs. vertical', href: '3-1-horizontal-vs-vertical.html' },
            { id: '32', label: '3.2 Load balancers (L4/L7)', href: '3-2-load-balancers.html' },
            { id: '33', label: '3.3 Stateless vs. stateful', href: '3-3-stateless-vs-stateful.html' },
            { id: '34', label: '3.4 Caching fundamentals', href: '3-4-caching-fundamentals.html' },
            { id: '35', label: '3.5 Eviction & stampedes', href: '3-5-cache-eviction-stampedes.html' },
            { id: '36', label: '3.6 CDNs & edge caching', href: '3-6-cdns-edge-caching.html' },
            { id: '37', label: '3.7 Rate limiting', href: '3-7-rate-limiting.html' },
            { id: '3mp', label: 'Mini project: News platform', href: '3-mp-news-platform.html' },
          ]
        },
        {
          id: 'p4', num: '4', title: 'Data Storage at Scale',
          lessons: [
            { id: '41', label: '4.1 B-Trees, LSM & indexes', href: '4-1-btrees-lsm-indexes.html' },
            { id: '42', label: '4.2 Transactions & isolation', href: '4-2-transactions-isolation.html' },
            { id: '43', label: '4.3 Replicas, lag & pools', href: '4-3-replicas-lag-pools.html' },
            { id: '44', label: '4.4 Partitioning & sharding', href: '4-4-partitioning-sharding.html' },
            { id: '45', label: '4.5 Consistent hashing', href: '4-5-consistent-hashing.html' },
            { id: '46', label: '4.6 NoSQL families', href: '4-6-nosql-families.html' },
            { id: '47', label: '4.7 Object storage (S3)', href: '4-7-object-storage.html' },
            { id: '48', label: '4.8 Search & inverted indexes', href: '4-8-search-inverted-indexes.html' },
            { id: '4mp', label: 'Mini project: E-commerce data', href: '4-mp-ecommerce-data.html' },
          ]
        },
        {
          id: 'p5', num: '5', title: 'Async, Queues & Sagas',
          lessons: [
            { id: '51', label: '5.1 Queues & workers', href: '5-1-queues-workers.html' },
            { id: '52', label: '5.2 Kafka & pub/sub', href: '5-2-kafka-pubsub.html' },
            { id: '53', label: '5.3 Retries, jitter & DLQ', href: '5-3-retries-jitter-dlq.html' },
            { id: '54', label: '5.4 Idempotency keys', href: '5-4-idempotency-keys.html' },
            { id: '55', label: '5.5 Transactional Outbox', href: '5-5-transactional-outbox.html' },
            { id: '56', label: '5.6 Microservices, gRPC & GQL', href: '5-6-microservices-grpc-graphql.html' },
            { id: '57', label: '5.7 Circuit breakers & shedding', href: '5-7-circuit-breakers-bulkheads.html' },
            { id: '58', label: '5.8 Distributed Sagas', href: '5-8-sagas-compensations.html' },
            { id: '5mp', label: 'Mini project: Order pipeline', href: '5-mp-order-pipeline.html' },
          ]
        },
      ]
    },
    {
      group: 'Mastery & Practice',
      items: [
        {
          id: 'p6', num: '6', title: 'LLD & Concurrency (Java)',
          lessons: [
            { id: '61', label: '6.1 Thread lifecycle & JMM', href: '6-1-jmm-visibility-atomicity.html' },
            { id: '62', label: '6.2 Locks, deadlocks & queues', href: '6-2-locks-deadlocks-coordination.html' },
            { id: '63', label: '6.3 Pools, CF & Virtual Threads', href: '6-3-pools-completablefuture-vthreads.html' },
            { id: '64', label: '6.4 LLD: Rate Limiter (Java)', href: '6-4-lld-rate-limiter-java.html' },
            { id: '65', label: '6.5 LLD: LRU Cache (Java)', href: '6-5-lld-lru-cache-java.html' },
            { id: '66', label: '6.6 LLD: Elevator System', href: '6-6-lld-elevator-system.html' },
            { id: '67', label: '6.7 LLD: Movie Booking', href: '6-7-lld-movie-booking-bookmyshow.html' },
            { id: '68', label: '6.8 LLD: Expense Splitter', href: '6-8-lld-expense-splitter-splitwise.html' },
            { id: '6mp', label: 'Mini project: Ride dispatch', href: '6-mp-ride-dispatch.html' },
          ]
        },
        {
          id: 'p7', num: '7', title: 'Distributed Systems Core',
          lessons: [
            { id: '71', label: '7.1 Partial failures & tracing', href: '7-1-partial-failures-observability.html' },
            { id: '72', label: '7.2 CAP, PACELC & consistency', href: '7-2-cap-pacelc-consistency.html' },
            { id: '73', label: '7.3 Replication & quorums', href: '7-3-replication-quorum-math.html' },
            { id: '74', label: '7.4 Raft, split-brain & 2PC', href: '7-4-raft-splitbrain-2pc-saga.html' },
            { id: '75', label: '7.5 Clocks, vector & gossip', href: '7-5-clocks-vector-clocks-gossip.html' },
            { id: '76', label: '7.6 Snowflake IDs & leases', href: '7-6-distributed-ids-snowflake.html' },
            { id: '77', label: '7.7 Dist. locks & fencing', href: '7-7-distributed-locks-fencing.html' },
            { id: '78', label: '7.8 Bloom & HyperLogLog', href: '7-8-bloom-filters-hyperloglog.html' },
            { id: '7mp', label: 'Capstone: ID & Lease Service', href: '7-mp-id-lease-service.html' },
          ]
        },
        {
          id: 'p8', num: '8', title: 'Observability & SRE',
          lessons: [
            { id: '81', label: '8.1 Capacity math', href: '8-1-capacity-math.html' },
            { id: '82', label: '8.2 Latency percentiles & tail', href: '8-2-latency-percentiles-tail.html' },
            { id: '83', label: '8.3 Logs, metrics & traces', href: '8-3-logs-metrics-traces.html' },
            { id: '84', label: '8.4 SLIs, SLOs & budgets', href: '8-4-slis-slos-error-budgets.html' },
            { id: '85', label: '8.5 Alerting & postmortems', href: '8-5-alerting-oncall-postmortems.html' },
            { id: '86', label: '8.6 Safe deploys & flags', href: '8-6-safe-deployments-flags.html' },
            { id: '87', label: '8.7 Security essentials', href: '8-7-security-owasp-2025.html' },
            { id: '88', label: '8.8 Disaster recovery (RPO/RTO)', href: '8-8-disaster-recovery-rpo-rto.html' },
            { id: '8mp', label: 'Capstone: Launch readiness', href: '8-mp-launch-readiness.html' },
          ]
        },
        {
          id: 'p9', num: '9', title: 'Case Studies & Capstone',
          lessons: [
            { id: '91', label: '9.1 URL Shortener (bit.ly)', href: '9-1-url-shortener.html' },
            { id: '92', label: '9.2 News Feed & Timeline', href: '9-2-news-feed-timeline.html' },
            { id: '93', label: '9.3 Real-Time Chat System', href: '9-3-realtime-chat-system.html' },
            { id: '94', label: '9.4 Search Autocomplete (Trie)', href: '9-4-search-autocomplete-trie.html' },
            { id: '95', label: '9.5 Video Streaming (YouTube)', href: '9-5-video-streaming-platform.html' },
            { id: '96', label: '9.6 Location Dispatch (Uber)', href: '9-6-location-dispatch-uber.html' },
            { id: '97', label: '9.7 Distributed Web Crawler', href: '9-7-distributed-web-crawler.html' },
            { id: '98', label: '9.8 Rate Limiter & Collab Docs', href: '9-8-distributed-limiter-collab-docs.html' },
            { id: '9mp', label: 'Capstone: Food Delivery', href: '9-mp-food-delivery-capstone.html' },
          ]
        },
        {
          id: 'p10', num: '10', title: 'Reading Designs & UML',
          lessons: [
            { id: '101', label: '10.1 Reading Existing Designs', href: '10-1-reading-existing-designs.html' },
            { id: '102', label: '10.2 UML Class Diagrams (Java)', href: '10-2-uml-class-diagrams-java.html' },
            { id: '103', label: '10.3 UML Sequence Diagrams', href: '10-3-uml-sequence-diagrams.html' },
            { id: '104', label: '10.4 All 5 Two-Way Flows', href: '10-4-two-way-communication-flows.html' },
            { id: '105', label: '10.5 State, Activity & ER', href: '10-5-state-activity-er-diagrams.html' },
            { id: '106', label: '10.6 C4 & Trust Boundaries', href: '10-6-c4-model-trust-boundaries.html' },
            { id: '107', label: '10.7 ADRs, RFCs & Matrices', href: '10-7-adrs-rfcs-tradeoff-matrices.html' },
            { id: '10mp', label: 'Workshop: Fix a Legacy App', href: '10-mp-legacy-reverse-workshop.html' },
          ]
        },
      ]
    }
  ];

  const sb = document.getElementById('courseSidebar');
  if (!sb) return;
  const activeId = document.body.dataset.lesson || '';

  let html = `<a class="sb-brand" href="index.html">
    <div class="sb-logo">SD</div>
    <div class="sb-brand-txt"><strong>System Design</strong><span>From 1 user to millions · Java</span></div>
  </a>
  <div class="sb-lessons" style="display:block;border:0;margin:0 0 0.5rem;padding:0;">
    <a href="index.html" class="${activeId === 'home' ? 'active' : ''}">⌂ Course map</a>
    <a href="whole-system.html" class="${activeId === 'whole' ? 'active' : ''}">⊞ Whole system (10 stages)</a>
  </div>`;

  for (const grp of PHASES) {
    html += `<div class="sb-group-lbl">${grp.group}</div>`;
    for (const p of grp.items) {
      const containsActive = p.lessons.some(l => l.id === activeId);
      const isOpen = p.open || containsActive;
      html += `<div class="sb-phase${isOpen ? ' open' : ''}">
        <button type="button" class="sb-phase-btn" aria-expanded="${isOpen}">
          <span class="pnum">${p.num}</span><span>${p.title}</span><span class="chev">▸</span>
        </button>
        <ul class="sb-lessons">${p.lessons.map(l => `<li><a href="${l.href}" class="${l.id === activeId ? 'active' : ''}">${l.label}</a></li>`).join('')}</ul>
      </div>`;
    }
  }
  sb.innerHTML = html;

  sb.querySelectorAll('.sb-phase-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.sb-phase');
      const open = wrap.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // Mobile sidebar drawer
  const toggleBtn = document.getElementById('btnMenu');
  const backdrop = document.getElementById('sbBackdrop');
  const closeSb = () => { sb.classList.remove('open'); if (backdrop) backdrop.classList.remove('open'); };
  if (toggleBtn) toggleBtn.addEventListener('click', () => { sb.classList.add('open'); if (backdrop) backdrop.classList.add('open'); });
  if (backdrop) backdrop.addEventListener('click', closeSb);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSb(); });
})();
