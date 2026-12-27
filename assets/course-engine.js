/* Reusable Interactive Engines for Redesigned System Design Course
 * Enhanced with AlgoMaster-inspired 3D tactile actors, smooth line-draw + moving packet dots,
 * glowing arrival pulses, curved self-loop arrows, clickable step dots, fullscreen mode & keyboard shortcuts.
 */
window.SDEngine = (() => {
  'use strict';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function fmt(s) {
    const codes = [];
    let out = esc(s);
    out = out.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0001'; });
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[\s(—–,])\*([^*\s](?:[^*]*?[^*\s])?)\*(?=[\s).,;!?]|$)/g, '$1<em>$2</em>');
    return out.replace(/\u0000(\d+)\u0001/g, (_, i) => '<code>' + codes[+i] + '</code>');
  }

  /* 1. Auto-build right TOC with timeline dots & scroll-spy */
  function initTOC() {
    const toc = document.getElementById('pageToc');
    if (!toc) return;
    const secs = Array.from(document.querySelectorAll('section.sec[id]'));
    if (!secs.length) return;
    const list = secs.map(s => {
      const h = s.querySelector('.sec-h');
      const lbl = h ? h.dataset.toc || h.textContent.replace(/^\d+\s*/, '').trim() : s.id;
      return `<li><a href="#${s.id}" data-toc-id="${s.id}">${esc(lbl)}</a></li>`;
    }).join('');
    toc.innerHTML = `<strong>On this page</strong><ul>${list}</ul>`;
    const links = Array.from(toc.querySelectorAll('a'));
    const setActive = id => links.forEach(a => a.classList.toggle('active', a.dataset.tocId === id));
    setActive(secs[0].id);
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => {
        const vis = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      }, { rootMargin: '-12% 0px -68% 0px', threshold: 0 });
      secs.forEach(s => obs.observe(s));
    }
  }

  /* Color palette for 3D extruded actor cubes */
  const ACTOR_PALETTES = [
    { top: '#dbe9ed', face: '#245d6d', side: '#18424e', icon: '#ffffff' }, // teal
    { top: '#f5e6ca', face: '#a87122', side: '#7a4f12', icon: '#ffffff' }, // amber
    { top: '#dcddef', face: '#464878', side: '#2f3157', icon: '#ffffff' }, // indigo
    { top: '#d4e8dc', face: '#2b6848', side: '#1d4a32', icon: '#ffffff' }, // sage
    { top: '#efd5d5', face: '#9c3838', side: '#6e2424', icon: '#ffffff' }, // brick
  ];

  /* 2. Chaptered Sequence Lane Player (Upgraded!) */
  function createSeqPlayer(mountId, cfg) {
    const root = document.getElementById(mountId);
    if (!root) return null;
    const NS = 'http://www.w3.org/2000/svg';
    let chIdx = 0, stIdx = 0, speed = 1, playing = false, rafId = null, lastTs = null, elapsed = 0, curDur = 920;
    let activeAnim = null;

    root.className = 'seq-player';
    root.innerHTML = `
      <div class="seq-chapters">
        <div class="seq-chap-list"></div>
        <button type="button" class="seq-fs-btn" data-act="fs" title="Expand diagram fullscreen">⛶ Expand</button>
      </div>
      <div class="seq-stage"><svg viewBox="0 0 720 340" role="img" aria-label="Animated sequence diagram"></svg></div>
      <div class="seq-controls">
        <div class="seq-btn-row">
          <button type="button" class="seq-btn" data-act="prev" title="Previous step (←)" aria-label="Previous step">◀</button>
          <button type="button" class="seq-btn play" data-act="play" title="Play or pause (Space)" aria-label="Play or pause">▶</button>
          <button type="button" class="seq-btn" data-act="next" title="Next step (→)" aria-label="Next step">▶</button>
          <button type="button" class="seq-btn" data-act="restart" title="Restart chapter (R)" aria-label="Restart chapter">↺</button>
          <span class="seq-step-lbl"></span>
        </div>
        <div class="seq-speeds"><span>Speed</span>${[0.5, 1, 1.5, 2].map(s => `<button type="button" class="seq-spd${s === 1 ? ' active' : ''}" data-s="${s}">${s}×</button>`).join('')}</div>
      </div>
      <div class="seq-dots" aria-label="Jump to step"></div>
      <div class="seq-inspect">
        <div class="seq-explain">
          <div class="se-meta"></div>
          <h4></h4>
          <p class="se-body"></p>
          <div class="seq-why"><strong>Why it matters</strong><span class="se-why"></span></div>
        </div>
        <div class="seq-wire"><span class="sw-lbl"></span><pre></pre></div>
      </div>`;

    const chapList = root.querySelector('.seq-chap-list');
    const btnFs = root.querySelector('[data-act="fs"]');
    const svg = root.querySelector('svg');
    const btnPrev = root.querySelector('[data-act="prev"]');
    const btnPlay = root.querySelector('[data-act="play"]');
    const btnNext = root.querySelector('[data-act="next"]');
    const btnRestart = root.querySelector('[data-act="restart"]');
    const stepLbl = root.querySelector('.seq-step-lbl');
    const dotsBar = root.querySelector('.seq-dots');
    const seMeta = root.querySelector('.se-meta');
    const seTitle = root.querySelector('h4');
    const seBody = root.querySelector('.se-body');
    const seWhy = root.querySelector('.se-why');
    const swLbl = root.querySelector('.sw-lbl');
    const swPre = root.querySelector('.seq-wire pre');

    chapList.innerHTML = cfg.chapters.map((c, i) => `<button type="button" class="seq-chap" data-ch="${i}"><span class="cn">${i + 1}</span><span>${esc(c.label)}</span></button>`).join('');

    function stopRaf() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } lastTs = null; }
    function pause() { playing = false; stopRaf(); btnPlay.textContent = '▶'; }

    function paintProgress(p) {
      if (!activeAnim) return;
      const a = activeAnim;
      const eff = Math.min(p, a.dropAt || 1);
      // Ease-out cubic for silky arrival
      const ease = 1 - Math.pow(1 - eff, 3);
      if (a.lineEl) {
        const len = a.totalLen;
        a.lineEl.setAttribute('stroke-dashoffset', ((1 - ease) * len).toFixed(1));
      }
      if (a.dotG) {
        if (a.selfLoop) {
          // Travel along curved self-loop arc
          const t = ease;
          const x = a.cx + Math.sin(t * Math.PI) * 58;
          const y = a.y - 10 + t * 20;
          a.dotG.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
        } else {
          const x = a.x1 + (a.x2 - a.x1) * ease;
          a.dotG.setAttribute('transform', `translate(${x.toFixed(1)},${a.y.toFixed(1)})`);
        }
        a.dotG.setAttribute('opacity', a.dropAt && p >= a.dropAt ? Math.max(0, 1 - (p - a.dropAt) * 4).toFixed(2) : '1');
      }
      if (a.headEl) a.headEl.setAttribute('opacity', ease > 0.86 ? '1' : '0');
      if (a.pillG) a.pillG.setAttribute('opacity', p > 0.28 ? Math.min(1, (p - 0.28) / 0.35).toFixed(2) : '0');
      if (a.pulseEl) a.pulseEl.setAttribute('opacity', p >= 0.92 && !a.dropAt ? '1' : '0');
    }

    function render(animateMode) {
      stopRaf();
      const ch = cfg.chapters[chIdx];
      const steps = ch.steps;
      stIdx = Math.max(0, Math.min(steps.length - 1, stIdx));
      const cur = steps[stIdx];

      chapList.querySelectorAll('button').forEach((b, i) => b.classList.toggle('active', i === chIdx));
      dotsBar.innerHTML = steps.map((_, i) => `<button type="button" class="seq-dot${i === stIdx ? ' active' : (i < stIdx ? ' past' : '')}" data-d="${i}" title="Step ${i + 1}" aria-label="Jump to step ${i + 1}"></button>`).join('');
      dotsBar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        pause(); stIdx = parseInt(b.dataset.d, 10); render('once');
      }));

      const lanes = cfg.lanes;
      const vw = 800;
      const laneW = 164, gap = 22;
      const totalW = lanes.length * laneW + (lanes.length - 1) * gap;
      const startX = (vw - totalW) / 2;
      const lx = i => startX + i * (laneW + gap) + laneW / 2;

      const rowH = 26, topY = 88;
      const viewH = topY + steps.length * rowH + 10;
      svg.setAttribute('viewBox', `0 0 ${vw} ${viewH}`);

      let out = `<defs>
        <filter id="sdDrop" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#161d26" flood-opacity="0.16"/>
        </filter>
        <filter id="sdGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>`;

      // Vertical dashed lifelines
      lanes.forEach((_, i) => {
        out += `<line x1="${lx(i)}" y1="80" x2="${lx(i)}" y2="${viewH - 6}" stroke="#cfc9bc" stroke-width="1.4" stroke-dasharray="5 4" stroke-linecap="round"/>`;
      });

      // 3D-extruded actor headers + live status pill (compact!)
      const states = cur.states || ch.defaultStates || lanes.map(() => ['', 'neutral']);
      lanes.forEach((ln, i) => {
        const bx = startX + i * (laneW + gap), cx = lx(i);
        const pal = ACTOR_PALETTES[i % ACTOR_PALETTES.length];
        const [stTxt, stTone] = states[i] || ['', 'neutral'];
        const isActive = (cur.from === i || cur.to === i);
        const toneMap = {
          neutral: ['#ece8df', '#58544d'],
          warn: ['#f7eedc', '#8a5b14'],
          ok: ['#e3efe8', '#22593a'],
          bad: ['#f6e5e5', '#8f2d2d'],
          info: ['#e2eef1', '#1a4c59'],
        };
        const [pbg, pfg] = toneMap[stTone] || toneMap.neutral;

        out += `<ellipse cx="${cx}" cy="56" rx="50" ry="4" fill="#161d26" opacity="${isActive ? '0.15' : '0.07'}"/>`;
        out += `<rect x="${bx}" y="8" width="${laneW}" height="46" rx="10" fill="${isActive ? '#ffffff' : '#faf9f5'}" stroke="${isActive ? pal.face : '#d8d2c6'}" stroke-width="${isActive ? 2.2 : 1.3}" ${isActive ? 'filter="url(#sdDrop)"' : ''}/>`;
        const ix = bx + 11, iy = 15;
        out += `<polygon points="${ix},${iy + 5} ${ix + 5},${iy} ${ix + 29},${iy} ${ix + 24},${iy + 5}" fill="${pal.top}"/>`;
        out += `<polygon points="${ix + 24},${iy + 5} ${ix + 29},${iy} ${ix + 29},${iy + 24} ${ix + 24},${iy + 29}" fill="${pal.side}"/>`;
        out += `<rect x="${ix}" y="${iy + 5}" width="24" height="24" rx="4" fill="${pal.face}"/>`;
        out += `<circle cx="${ix + 12}" cy="${iy + 17}" r="9" fill="#ffffff" opacity="0.88"/>`;
        out += `<text x="${ix + 12}" y="${iy + 21}" text-anchor="middle" font-size="11.2">${ln.icon}</text>`;
        out += `<text x="${bx + 47}" y="29" font-size="11" font-weight="800" fill="#1c2128">${esc(ln.name)}</text>`;
        out += `<text x="${bx + 47}" y="43" font-size="8.4" font-weight="600" fill="#626872">${esc(ln.sub)}</text>`;
        if (stTxt) {
          out += `<rect x="${bx + 18}" y="58" width="${laneW - 36}" height="18" rx="9" fill="${pbg}" stroke="${isActive ? pal.face : 'transparent'}" stroke-width="0.9"/>`;
          out += `<text x="${cx}" y="70" text-anchor="middle" font-size="8.1" font-weight="800" fill="${pfg}">${esc(stTxt)}</text>`;
        }
      });

      // Step rows (compact & legible!)
      steps.forEach((s, i) => {
        const ry = topY + i * rowH + rowH / 2;
        const isCur = i === stIdx;
        const isPast = i < stIdx;
        const col = s.tone === 'bad' ? '#9c3838' : (s.tone === 'ok' ? '#2b6848' : (s.tone === 'warn' ? '#a87122' : '#245d6d'));

        out += `<g class="seq-row" data-r="${i}" style="cursor:pointer">`;
        out += `<rect x="14" y="${ry - 12}" width="${vw - 28}" height="24" rx="6" fill="${isCur ? '#e9e5db' : (isPast ? '#f7f5f0' : 'transparent')}" stroke="${isCur ? '#bdb5a6' : 'transparent'}" stroke-width="1"/>`;
        out += `<circle cx="28" cy="${ry}" r="8" fill="${isCur ? '#161d26' : (isPast ? '#c8c2b4' : 'transparent')}" stroke="${isCur || isPast ? 'none' : '#cfc9bc'}" stroke-width="1"/>`;
        out += `<text x="28" y="${ry + 3}" text-anchor="middle" font-size="8.0" font-weight="800" fill="${isCur ? '#fff' : (isPast ? '#fff' : '#8b8f96')}">${i + 1}</text>`;

        if (isPast && !isCur) {
          if (s.from === s.to) {
            const cx = lx(s.from);
            out += `<path d="M${cx},${ry - 9} C${cx + 56},${ry - 14} ${cx + 56},${ry + 14} ${cx + 6},${ry + 9}" fill="none" stroke="${col}" stroke-width="1.6" opacity="0.5"/>`;
            out += `<polygon points="${cx + 2},${ry + 9} ${cx + 10},${ry + 5} ${cx + 10},${ry + 13}" fill="${col}" opacity="0.5"/>`;
            out += `<text x="${cx + 46}" y="${ry + 3}" font-size="8.4" font-weight="700" fill="${col}" opacity="0.6" style="paint-order:stroke;stroke:#f7f5f0;stroke-width:3px">${esc(s.pill)}</text>`;
          } else {
            const x1 = lx(s.from), x2 = lx(s.to), dir = x2 > x1 ? 1 : -1;
            const endX = s.dropAt ? x1 + (x2 - x1) * s.dropAt : x2;
            out += `<line x1="${x1}" y1="${ry}" x2="${endX - dir * 5}" y2="${ry}" stroke="${col}" stroke-width="1.8" ${s.dashed ? 'stroke-dasharray="5 3"' : ''} opacity="0.48"/>`;
            if (s.dropAt) out += `<text x="${endX}" y="${ry + 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#9c3838" opacity="0.6">✕</text>`;
            else out += `<polygon points="${x2},${ry} ${x2 - dir * 8},${ry - 4} ${x2 - dir * 8},${ry + 4}" fill="${col}" opacity="0.48"/>`;
            const mx = (x1 + endX) / 2;
            out += `<text x="${mx}" y="${ry - 5}" text-anchor="middle" font-size="8.2" font-weight="700" fill="${col}" opacity="0.62" style="paint-order:stroke;stroke:#f7f5f0;stroke-width:3.5px">${esc(s.pill)}</text>`;
          }
        }
        out += `</g>`;
      });

      out += `<g id="seqActiveLayer"></g>`;
      svg.innerHTML = out;

      svg.querySelectorAll('.seq-row').forEach(r => r.addEventListener('click', () => {
        pause(); stIdx = parseInt(r.dataset.r, 10); render('once');
      }));

      // Inspector update
      stepLbl.textContent = `Step ${stIdx + 1} / ${steps.length}`;
      seMeta.textContent = `${ch.label}, step ${stIdx + 1} of ${steps.length}`;
      seTitle.textContent = cur.title;
      seBody.innerHTML = fmt(cur.body);
      seWhy.innerHTML = fmt(cur.why);
      swLbl.textContent = cur.wireTitle || 'Wire details';
      swPre.textContent = cur.wire || '';
      btnPrev.disabled = stIdx <= 0;
      btnNext.disabled = stIdx >= steps.length - 1;

      // Build animated current-step overlay (line wipe + travelling packet dot + arrival pulse!)
      const al = svg.querySelector('#seqActiveLayer');
      const ry = topY + stIdx * rowH + rowH / 2;
      const col = cur.tone === 'bad' ? '#9c3838' : (cur.tone === 'ok' ? '#2b6848' : (cur.tone === 'warn' ? '#a87122' : '#245d6d'));
      activeAnim = null;

      if (cur.from === cur.to) {
        // Curved self-loop arrow
        const cx = lx(cur.from);
        const path = document.createElementNS(NS, 'path');
        const d = `M${cx},${ry - 9} C${cx + 68},${ry - 18} ${cx + 68},${ry + 18} ${cx + 8},${ry + 9}`;
        path.setAttribute('d', d); path.setAttribute('fill', 'none'); path.setAttribute('stroke', col);
        path.setAttribute('stroke-width', '2.4'); path.setAttribute('stroke-dasharray', '190'); path.setAttribute('stroke-dashoffset', '190');
        al.appendChild(path);

        const head = document.createElementNS(NS, 'polygon');
        head.setAttribute('points', `${cx + 1},${ry + 9} ${cx + 10},${ry + 4.5} ${cx + 10},${ry + 13.5}`);
        head.setAttribute('fill', col); head.setAttribute('opacity', '0'); al.appendChild(head);

        const pillG = document.createElementNS(NS, 'g'); pillG.setAttribute('opacity', '0');
        const pw = Math.min(200, Math.max(96, cur.pill.length * 5.8 + 20));
        const px = Math.min(vw - 24 - pw, cx + 54);
        const prect = document.createElementNS(NS, 'rect');
        prect.setAttribute('x', String(px)); prect.setAttribute('y', String(ry - 10)); prect.setAttribute('width', String(pw)); prect.setAttribute('height', '20');
        prect.setAttribute('rx', '10'); prect.setAttribute('fill', '#ffffff'); prect.setAttribute('stroke', col); prect.setAttribute('stroke-width', '1.4');
        const ptxt = document.createElementNS(NS, 'text');
        ptxt.setAttribute('x', String(px + pw / 2)); ptxt.setAttribute('y', String(ry + 3.0)); ptxt.setAttribute('text-anchor', 'middle');
        ptxt.setAttribute('font-size', '8.4'); ptxt.setAttribute('font-weight', '800'); ptxt.setAttribute('fill', col); ptxt.textContent = cur.pill;
        pillG.appendChild(prect); pillG.appendChild(ptxt); al.appendChild(pillG);

        const dotG = document.createElementNS(NS, 'g');
        const dc = document.createElementNS(NS, 'circle');
        dc.setAttribute('r', '5.5'); dc.setAttribute('fill', col); dc.setAttribute('stroke', '#fff'); dc.setAttribute('stroke-width', '2');
        dotG.appendChild(dc); al.appendChild(dotG);

        activeAnim = { selfLoop: true, cx, y: ry, lineEl: path, totalLen: 190, headEl: head, pillG, dotG };
      } else {
        const x1 = lx(cur.from), x2 = lx(cur.to), dir = x2 > x1 ? 1 : -1;
        const endX = cur.dropAt ? x1 + (x2 - x1) * cur.dropAt : x2;
        const totalLen = Math.abs(endX - x1);

        // Soft shadow track
        const track = document.createElementNS(NS, 'line');
        track.setAttribute('x1', String(x1)); track.setAttribute('y1', String(ry));
        track.setAttribute('x2', String(endX)); track.setAttribute('y2', String(ry));
        track.setAttribute('stroke', '#161d26'); track.setAttribute('stroke-width', '5'); track.setAttribute('opacity', '0.07');
        al.appendChild(track);

        // Main animated arrow line
        const line = document.createElementNS(NS, 'line');
        line.setAttribute('x1', String(x1)); line.setAttribute('y1', String(ry));
        line.setAttribute('x2', String(endX - dir * (cur.dropAt ? 0 : 6))); line.setAttribute('y2', String(ry));
        line.setAttribute('stroke', col); line.setAttribute('stroke-width', '2.5');
        if (cur.dashed) line.setAttribute('class', 'sd-flow-dash');
        else { line.setAttribute('stroke-dasharray', String(totalLen)); line.setAttribute('stroke-dashoffset', String(totalLen)); }
        al.appendChild(line);

        // Arrowhead or drop X
        let head = null;
        if (cur.dropAt) {
          const xmark = document.createElementNS(NS, 'text');
          xmark.setAttribute('x', String(endX)); xmark.setAttribute('y', String(ry + 5));
          xmark.setAttribute('text-anchor', 'middle'); xmark.setAttribute('font-size', '14');
          xmark.setAttribute('font-weight', '900'); xmark.setAttribute('fill', '#9c3838'); xmark.setAttribute('opacity', '0');
          xmark.textContent = '✕'; al.appendChild(xmark); head = xmark;
        } else {
          const poly = document.createElementNS(NS, 'polygon');
          poly.setAttribute('points', `${x2},${ry} ${x2 - dir * 10},${ry - 5} ${x2 - dir * 10},${ry + 5}`);
          poly.setAttribute('fill', col); poly.setAttribute('opacity', '0'); al.appendChild(poly); head = poly;
        }

        // Delayed floating pill with halo
        const pillG = document.createElementNS(NS, 'g'); pillG.setAttribute('opacity', '0');
        const mx = (x1 + endX) / 2;
        const pw = Math.min(220, Math.max(96, cur.pill.length * 5.9 + 22));
        const prect = document.createElementNS(NS, 'rect');
        prect.setAttribute('x', String(mx - pw / 2)); prect.setAttribute('y', String(ry - 12)); prect.setAttribute('width', String(pw)); prect.setAttribute('height', '22');
        prect.setAttribute('rx', '11'); prect.setAttribute('fill', '#ffffff'); prect.setAttribute('stroke', col); prect.setAttribute('stroke-width', '1.4');
        prect.setAttribute('filter', 'url(#sdDrop)');
        const ptxt = document.createElementNS(NS, 'text');
        ptxt.setAttribute('x', String(mx)); ptxt.setAttribute('y', String(ry + 2.4)); ptxt.setAttribute('text-anchor', 'middle');
        ptxt.setAttribute('font-size', '8.8'); ptxt.setAttribute('font-weight', '800'); ptxt.setAttribute('fill', col); ptxt.textContent = cur.pill;
        pillG.appendChild(prect); pillG.appendChild(ptxt); al.appendChild(pillG);

        // Arrival pulse ring
        const pulse = document.createElementNS(NS, 'circle');
        pulse.setAttribute('cx', String(endX)); pulse.setAttribute('cy', String(ry));
        pulse.setAttribute('r', '6'); pulse.setAttribute('fill', 'none');
        pulse.setAttribute('stroke', col); pulse.setAttribute('stroke-width', '2');
        pulse.setAttribute('class', 'sd-pulse-ring'); pulse.setAttribute('opacity', '0');
        al.appendChild(pulse);

        // Glowing travelling packet dot
        const dotG = document.createElementNS(NS, 'g');
        const dc = document.createElementNS(NS, 'circle');
        dc.setAttribute('r', '6.2'); dc.setAttribute('fill', col); dc.setAttribute('stroke', '#fff'); dc.setAttribute('stroke-width', '2');
        dc.setAttribute('filter', 'url(#sdGlow)');
        dotG.appendChild(dc); al.appendChild(dotG);

        activeAnim = { x1, x2, y: ry, dropAt: cur.dropAt, lineEl: cur.dashed ? null : line, totalLen, headEl: head, pillG, dotG, pulseEl: pulse };
      }

      if (animateMode === 'play' || animateMode === 'once') {
        elapsed = 0; curDur = 920; lastTs = null;
        const tick = ts => {
          if (animateMode === 'play' && !playing) { stopRaf(); return; }
          if (lastTs === null) lastTs = ts;
          elapsed += Math.min(80, ts - lastTs) * speed;
          lastTs = ts;
          const p = Math.min(1, elapsed / curDur);
          paintProgress(p);
          if (elapsed >= (animateMode === 'play' ? curDur + 700 : curDur)) {
            stopRaf();
            if (animateMode === 'play' && playing) {
              if (stIdx < steps.length - 1) { stIdx++; render('play'); }
              else pause();
            }
            return;
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } else {
        paintProgress(1);
      }
    }

    chapList.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      pause(); chIdx = parseInt(b.dataset.ch, 10); stIdx = 0; render('once');
    }));
    btnFs.addEventListener('click', () => {
      const fsOn = root.classList.toggle('is-fullscreen');
      btnFs.textContent = fsOn ? '✕ Exit fullscreen' : '⛶ Expand';
    });
    btnPrev.addEventListener('click', () => { pause(); if (stIdx > 0) { stIdx--; render('once'); } });
    btnNext.addEventListener('click', () => { pause(); if (stIdx < cfg.chapters[chIdx].steps.length - 1) { stIdx++; render('once'); } });
    btnRestart.addEventListener('click', () => { pause(); stIdx = 0; render('once'); });
    btnPlay.addEventListener('click', () => {
      if (playing) { pause(); return; }
      if (stIdx >= cfg.chapters[chIdx].steps.length - 1) stIdx = 0;
      playing = true; btnPlay.textContent = '❚❚'; render('play');
    });
    root.querySelectorAll('.seq-spd').forEach(b => b.addEventListener('click', () => {
      speed = parseFloat(b.dataset.s);
      root.querySelectorAll('.seq-spd').forEach(x => x.classList.toggle('active', x === b));
    }));

    // Keyboard shortcuts (Space, ArrowLeft, ArrowRight, R, Esc to exit fullscreen)
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && root.classList.contains('is-fullscreen')) {
        root.classList.remove('is-fullscreen'); btnFs.textContent = '⛶ Expand'; return;
      }
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' && !btnNext.disabled) { e.preventDefault(); btnNext.click(); }
      else if (e.key === 'ArrowLeft' && !btnPrev.disabled) { e.preventDefault(); btnPrev.click(); }
      else if (e.key === ' ') { e.preventDefault(); btnPlay.click(); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); btnRestart.click(); }
    });

    render('static');
    return { pause, goChapter: i => { pause(); chIdx = i; stIdx = 0; render('once'); } };
  }

  /* 3. Interactive Concept Explorer */
  function createExplorer(mountId, items, drawSvgFn) {
    const root = document.getElementById(mountId);
    if (!root) return;
    let active = 0;
    root.className = 'explorer';
    root.innerHTML = `<div class="exp-tabs"></div><div class="exp-body"><div class="exp-svg-wrap"></div><div class="exp-detail"></div></div>`;
    const tabs = root.querySelector('.exp-tabs');
    const svgWrap = root.querySelector('.exp-svg-wrap');
    const detail = root.querySelector('.exp-detail');
    tabs.innerHTML = items.map((it, i) => `<button type="button" class="exp-tab" data-i="${i}">${esc(it.label)}</button>`).join('');
    tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { active = +b.dataset.i; paint(); }));
    function renderField(val) {
      return Array.isArray(val) ? `<ul>${val.map(v => `<li>${fmt(v)}</li>`).join('')}</ul>` : fmt(val);
    }
    function paint() {
      const it = items[active];
      tabs.querySelectorAll('button').forEach((b, i) => b.classList.toggle('active', i === active));
      svgWrap.innerHTML = drawSvgFn(items, active);
      svgWrap.querySelectorAll('[data-exp]').forEach(el => el.addEventListener('click', () => { active = +el.dataset.exp; paint(); }));
      detail.innerHTML = `
        <h3>${esc(it.title)}</h3>
        ${it.def ? `<div class="exp-def">${fmt(it.def)}</div>` : ''}
        <div class="exp-plain">${fmt(it.plain)}</div>
        <div class="exp-grid">
          <div class="exp-mini"><strong>Everyday example</strong>${renderField(it.everyday)}</div>
          <div class="exp-mini"><strong>Technical example</strong>${renderField(it.technical)}</div>
          <div class="exp-mini"><strong>How it breaks</strong>${renderField(it.breaks)}</div>
          <div class="exp-mini"><strong>How to protect</strong>${renderField(it.fix)}</div>
        </div>`;
    }
    paint();
  }

  /* 4. Interactive Classifier */
  function createClassifier(mountId, title, choices, questions) {
    const root = document.getElementById(mountId);
    if (!root) return;
    let idx = 0, picked = null, checked = false;
    const results = questions.map(() => null);
    root.className = 'classifier';
    root.innerHTML = `
      <div class="clf-head"><strong>${esc(title)}</strong><span>Pick one, then check</span></div>
      <div class="clf-grid">
        <div class="clf-prompt"><div class="cp-idx"></div><div class="cp-title"></div><p></p></div>
        <div>
          <div class="clf-pills"></div>
          <div class="clf-foot">
            <div class="seq-btn-row"><button type="button" class="btn-solid" data-act="check" disabled>Check</button><button type="button" class="btn-out" data-act="next">Next item</button></div>
            <div class="clf-dots"></div>
          </div>
        </div>
      </div>
      <div class="clf-fb"></div>`;
    const cpIdx = root.querySelector('.cp-idx'), cpTitle = root.querySelector('.cp-title'), cpBody = root.querySelector('.clf-prompt p');
    const pills = root.querySelector('.clf-pills'), dots = root.querySelector('.clf-dots'), fb = root.querySelector('.clf-fb');
    const btnCheck = root.querySelector('[data-act="check"]'), btnNext = root.querySelector('[data-act="next"]');
    function paint() {
      const q = questions[idx];
      cpIdx.textContent = `Scenario ${idx + 1} of ${questions.length}`;
      cpTitle.textContent = q.title;
      cpBody.textContent = q.desc;
      pills.innerHTML = choices.map(c => {
        let cls = 'clf-pill';
        if (checked) { if (c === q.ans) cls += ' ok'; else if (c === picked) cls += ' bad'; }
        else if (c === picked) cls += ' sel';
        return `<button type="button" class="${cls}" data-c="${esc(c)}">${esc(c)}</button>`;
      }).join('');
      pills.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (checked) return; picked = b.dataset.c; btnCheck.disabled = false; paint(); }));
      dots.innerHTML = results.map((r, i) => `<span class="clf-dot${r === true ? ' ok' : (r === false ? ' bad' : '')}${i === idx ? ' cur' : ''}"></span>`).join('');
      btnNext.textContent = idx >= questions.length - 1 ? 'Start over' : 'Next item';
      btnCheck.disabled = checked || !picked;
    }
    btnCheck.addEventListener('click', () => {
      if (!picked || checked) return;
      const q = questions[idx]; checked = true; const ok = picked === q.ans; results[idx] = ok;
      fb.innerHTML = (ok ? '<strong>Spot on!</strong> ' : `<strong>Best fit: ${esc(q.ans)}.</strong> `) + fmt(q.why);
      fb.className = 'clf-fb show ' + (ok ? 'ok' : 'bad'); paint();
    });
    btnNext.addEventListener('click', () => {
      idx = idx >= questions.length - 1 ? 0 : idx + 1; picked = null; checked = false; fb.className = 'clf-fb'; paint();
    });
    paint();
  }

  /* 5. Shuffled Quiz Engine */
  function createQuiz(mountId, scoreId, resetId, items) {
    const root = document.getElementById(mountId), scoreEl = document.getElementById(scoreId), resetBtn = document.getElementById(resetId);
    if (!root) return;
    function render() {
      const ans = {}; root.innerHTML = '';
      const offset = Math.floor(Math.random() * 4);
      const slots = items.map((_, i) => (offset + i) % 4).sort(() => Math.random() - 0.5);
      items.forEach((it, qi) => {
        const card = document.createElement('div'); card.className = 'qz-card';
        const q = document.createElement('div'); q.className = 'qz-q'; q.innerHTML = `${qi + 1}. ` + fmt(it.q); card.appendChild(q);
        const opts = document.createElement('div'); opts.className = 'qz-opts';
        const fb = document.createElement('div'); fb.className = 'qz-fb';
        const correctTxt = it.o[it.a];
        const wrong = it.o.filter((_, idx) => idx !== it.a).sort(() => Math.random() - 0.5);
        const slot = slots[qi] % it.o.length;
        const display = [...wrong]; display.splice(slot, 0, correctTxt);
        display.forEach((txt, oi) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'qz-opt'; b.innerHTML = fmt(txt);
          b.addEventListener('click', () => {
            if (ans[qi] !== undefined) return;
            const ok = oi === slot; ans[qi] = ok;
            opts.querySelectorAll('button').forEach((bb, bi) => {
              bb.disabled = true;
              if (bi === slot) bb.classList.add('correct');
              else if (bi === oi && !ok) bb.classList.add('wrong');
            });
            fb.innerHTML = fmt(ok ? it.ok : it.no); fb.className = 'qz-fb show ' + (ok ? 'ok' : 'no');
            if (scoreEl) scoreEl.textContent = `Score: ${Object.values(ans).filter(Boolean).length} / ${items.length} (${Object.keys(ans).length} answered)`;
          });
          opts.appendChild(b);
        });
        card.appendChild(opts); card.appendChild(fb); root.appendChild(card);
      });
      if (scoreEl) scoreEl.textContent = `Score: 0 / ${items.length} answered`;
    }
    if (resetBtn) resetBtn.addEventListener('click', render);
    render();
  }

  return { initTOC, createSeqPlayer, createExplorer, createClassifier, createQuiz, fmt };
})();
