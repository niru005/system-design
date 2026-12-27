# Phase-Wise Redesign Rollout Plan

Goal: Redesign the entire 11-phase System Design course (`98 lessons`, `313 quiz questions`) in the calm, warm-stone 3-column editorial handbook style shown in `reference/`, keeping **100% offline zero-dependency HTML/CSS/JS**.

## Design System Built (`redesign/assets/`)
- `redesign/assets/course.css` — warm-linen palette (`#f3f1ec` / `#eae7df` / `#faf9f5` / `#161d26`), muted semantic accents (teal `#245d6d`, amber `#a87122`, sage `#2b6848`, brick `#9c3838`, indigo `#464878`), 3-column layout (fixed sidebar + centered reading column + scroll-spy right TOC), responsive mobile drawer, and print CSS.
- `redesign/assets/course-nav.js` — shared collapsible left sidebar navigation across Phases 0–10 + Big Picture map.
- `redesign/assets/course-engine.js` — reusable widgets:
  1. **Chaptered Sequence Lane Player** (animated swimlanes, live status pills, solid/dashed arrows, moving dots, true pause/freeze, 0.5×–2× speed, dark wire/JSON/SQL inspector).
  2. **Dark Live Calculator** (left range sliders + right `#161d26` readout card).
  3. **Interactive Concept Explorer** (clickable SVG wheel/diagram + plain/everyday/technical/break/fix).
  4. **Interactive Classifier** (pill choices + Check + instant feedback + progress dots).
  5. **Shuffled Quiz Engine** (safe inline `fmt()` code/bold/em rendering + score bar).
  6. **Auto-generated Right TOC** with `IntersectionObserver` scroll-spy.

## Flagship Preview Ready for Approval
- `redesign/index.html` — redesigned editorial Course Map.
- `redesign/0-6-opening-a-website.html` — complete Lesson 0.6 showcasing every widget from `reference/`.

## Phase-by-Phase Migration Order (after approval)
1. **Batch 1 — Phase 0 (Foundations):** Migrate `0.1–0.8` + Quote API mini-project (keep `0.6` as the anchor).
2. **Batch 2 — Phase 1 (Single Server):** Add CPU/RAM/Disk latency calculator, Reverse Proxy lane player, Thread Pool saturation player & Sync/Async comparison.
3. **Batch 3 — Phase 2 (LLD in Java):** Add clickable SOLID explorer, UML arrow matcher & dark Java code inspectors.
4. **Batch 4 — Phase 3 (Horizontal Scaling):** Load Balancer chaptered player, Cache-Aside/Write-Through/Write-Back sequence, Eviction classifier, CDN & Rate Limiter slider calculators.
5. **Batch 5 — Phase 4 (Data Storage):** B-Tree/LSM explorer, ACID/Isolation write-skew lane player, Sharding/Consistent Hashing calculator, NoSQL matcher.
6. **Batch 6 — Phase 5 (Async & Microservices):** Kafka vs. RabbitMQ comparison, Retry/Backoff/DLQ lane player, 3-step Idempotency & Outbox dark payload inspector, Saga refund failure player.
7. **Batch 7 — Phase 6 (LLD Mastery & Java Concurrency):** JMM/Happens-Before lane player, Deadlock vs. Ordered-Lock player, ThreadPool/Virtual Threads calculator, LRU/Elevator/BookMyShow/Splitwise interactive sandboxes.
8. **Batch 8 — Phase 7 (Distributed Systems):** CAP majority/minority explorer, Raft term election lane player, Quorum math calculator, Fencing-token SQL inspector, Snowflake & Bloom/HLL calculators.
9. **Batch 9 — Phase 8 (Observability & SRE):** Dark Capacity Math & Error Budget calculators, Tail-latency amplification slider (`1-(1-p)^N`), OTel trace waterfall player, Canary rollout & OWASP 2025 cards.
10. **Batch 10 — Phase 9 (Case Studies & Food Delivery Capstone):** Chaptered lane players for all 8 case studies + full Food Delivery Capstone with API/SQL/Java dark inspector.
11. **Batch 11 — Phase 10 (Reading Designs, UML & 2-Way Flows) + Whole System Map:** Upgrade all 5 two-way flows into the Chaptered Sequence Lane Player, C4 zoom explorer, ADR trade-off calculator, and migrate `whole-system.html` + promote `redesign/` to root once all phases pass full verification.

## Verification Checklist per Batch
- `vm.Script` syntax check + zero missing local asset links + zero broken internal/external URLs
- Mobile (~390px) & laptop (~1440px) visual review + true Pause check on every Sequence Player
- Quiz shuffling & balanced A/B/C/D spread + zero raw backticks/entities
