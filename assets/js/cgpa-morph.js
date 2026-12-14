/*
 * Ashwath Raj — ASCII Portrait → Scroll-Driven CGPA Reconstruction Engine
 * Pure Canvas 2D + native DOM geometry; zero external dependencies.
 * Source of truth: assets/cgpa-morph/cgpa-ascii-particles.json
 */
(() => {
  "use strict";

  if (document.body.dataset.page !== "home") return;

  const PARTICLES_URL = "assets/cgpa-morph/cgpa-ascii-particles.json";
  const CONFIG_URL = "assets/cgpa-morph/cgpa-morph-config.json";
  const PHOTO_URL = "assets/portraits/ashwath-profile-photo.png";
  const FONT_STACK = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace';
  const SERIF_STACK = 'Georgia, "Times New Roman", Times, serif';
  const SANS_STACK = 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const SUB_GLYPHS = ["#", "+", "*", "=", ":", "-"];

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const quinticInOut = t => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) * 0.5);
  const fract = x => x - Math.floor(x);

  function parseHexColor(hex) {
    const clean = String(hex || "#111111").replace("#", "");
    const num = parseInt(clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean, 16) || 0x111111;
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function rgbString(r, g, b) {
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }

  // Sutherland-Hodgman half-plane clip on unit square [0,1]^2 for ax + by <= c
  function clipUnitSquare(a, b, c) {
    const poly = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1]
    ];
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i];
      const prev = poly[(i + poly.length - 1) % poly.length];
      const curVal = a * cur[0] + b * cur[1] - c;
      const prevVal = a * prev[0] + b * prev[1] - c;
      const curIn = curVal <= 0;
      const prevIn = prevVal <= 0;
      if (curIn !== prevIn) {
        const denom = prevVal - curVal;
        const t = Math.abs(denom) > 1e-6 ? prevVal / denom : 0;
        out.push([
          clamp(prev[0] + (cur[0] - prev[0]) * t, 0, 1),
          clamp(prev[1] + (cur[1] - prev[1]) * t, 0, 1)
        ]);
      }
      if (curIn) out.push(cur);
    }
    return out;
  }

  function polygonToCss(points) {
    if (!points.length) return "polygon(0% 0%, 0% 0%, 0% 0%)";
    return `polygon(${points.map(p => `${(p[0] * 100).toFixed(2)}% ${(p[1] * 100).toFixed(2)}%`).join(", ")})`;
  }

  async function initMorph() {
    const sourceRegion = document.getElementById("header-art-region");
    const targetFigure = document.getElementById("cgpa-morph-target");
    const headingEl = document.querySelector("[data-morph-heading]");
    const overlineEl = document.querySelector("[data-morph-overline]");
    const subtitleEl = document.querySelector("[data-morph-subtitle]");
    const colophonEl = document.querySelector("[data-morph-colophon]");
    const corridorProgressEl = document.getElementById("morph-corridor-progress");
    const corridorStateEl = document.getElementById("morph-corridor-state");
    const barElements = [...document.querySelectorAll(".cgpa-fill[data-bar-id]")];

    if (!sourceRegion || !targetFigure || barElements.length < 3) return;

    let particleData;
    let configData = null;
    try {
      const [pRes, cRes] = await Promise.all([
        fetch(PARTICLES_URL),
        fetch(CONFIG_URL).catch(() => null)
      ]);
      if (!pRes.ok) throw new Error(`HTTP ${pRes.status} loading ${PARTICLES_URL}`);
      particleData = await pRes.json();
      if (cRes && cRes.ok) configData = await cRes.json();
    } catch (err) {
      console.error("[cgpa-morph] Failed to load particle dataset:", err);
      return;
    }

    const rawParticles = particleData.particles || [];
    const count = rawParticles.length;
    if (!count) return;

    const gridCols = particleData.grid?.columns || 96;
    const gridRows = particleData.grid?.rows || 54;
    const ramp = particleData.grid?.ramp || "@%#*+=-:. ";
    const scaleMin = configData?.academicScale?.min ?? particleData.academicScale?.min ?? 9.0;
    const scaleMax = configData?.academicScale?.max ?? particleData.academicScale?.max ?? 10.0;

    // Map destination metadata and dynamically enforce bar fill percentage formula:
    // ((value - 9.0) / (10.0 - 9.0)) * 100
    const destinations = configData?.destinations || particleData.destinations || [];
    const barIdToIndex = new Map();
    const barDomByIndex = [];
    const barBaseColors = [];

    destinations.forEach((dest, idx) => {
      barIdToIndex.set(dest.id, idx);
      const el = barElements.find(node => node.dataset.barId === dest.id) || barElements[idx];
      barDomByIndex[idx] = el;
      barBaseColors[idx] = parseHexColor(dest.color);
      if (el) {
        const val = Number(dest.value);
        const fillPercentage = ((val - scaleMin) / (scaleMax - scaleMin)) * 100;
        el.style.width = `${ clamp(fillPercentage, 0, 100).toFixed(2) }%`;
        el.dataset.computedWidth = `${ fillPercentage.toFixed(0) }%`;
      }
    });

    // Pre-allocate cached particle arrays (zero allocations inside rAF)
    const chars = new Array(count);
    const altChars = new Array(count);
    const normX = new Float32Array(count);
    const normY = new Float32Array(count);
    const srcDocX = new Float32Array(count);
    const srcDocY = new Float32Array(count);
    const dstDocX = new Float32Array(count);
    const dstDocY = new Float32Array(count);
    const sr = new Uint8Array(count);
    const sg = new Uint8Array(count);
    const sb = new Uint8Array(count);
    const tr = new Uint8Array(count);
    const tg = new Uint8Array(count);
    const tb = new Uint8Array(count);
    const srcColorCss = new Array(count);
    const dstColorCss = new Array(count);
    const lum = new Float32Array(count);
    const seed1 = new Float32Array(count);
    const seed2 = new Float32Array(count);
    const seed3 = new Float32Array(count);
    const delays = new Float32Array(count);
    const barIndices = new Uint8Array(count);
    const targetU = new Float32Array(count);
    const targetV = new Float32Array(count);
    const isCoreFace = new Uint8Array(count);
    const activeMask = new Uint8Array(count);

    const occupiedCells = new Uint8Array(gridCols * gridRows);

    for (let i = 0; i < count; i++) {
      const p = rawParticles[i];
      const ch = p.char || ".";
      chars[i] = ch;

      const rIdx = ramp.indexOf(ch);
      if (rIdx >= 0 && rIdx < ramp.length - 2) {
        altChars[i] = ramp[clamp(rIdx + (i % 2 === 0 ? 1 : -1), 0, ramp.length - 2)];
      } else {
        altChars[i] = ch;
      }

      const nx = Number(p.x) || 0;
      const ny = Number(p.y) || 0;
      normX[i] = nx;
      normY[i] = ny;

      const col = Math.round(nx * (gridCols - 1));
      const row = Math.round(ny * (gridRows - 1));
      if (col >= 0 && col < gridCols && row >= 0 && row < gridRows) {
        occupiedCells[row * gridCols + col] = 1;
      }

      // Preserve original sampled colour while anchoring ultra-pale tones slightly for #f8f8f6 paper contrast
      const [origR, origG, origB] = parseHexColor(p.sourceColor);
      const lVal = Number(p.luminance) || 0.25;
      lum[i] = lVal;
      const paperTone = lVal > 0.72 ? 0.78 : 0.85;
      sr[i] = clamp(Math.round(origR * paperTone), 0, 255);
      sg[i] = clamp(Math.round(origG * (paperTone - 0.01)), 0, 255);
      sb[i] = clamp(Math.round(origB * paperTone), 0, 255);
      srcColorCss[i] = rgbString(sr[i], sg[i], sb[i]);

      const bIdx = barIdToIndex.get(p.target?.barId) ?? (i % 3);
      barIndices[i] = bIdx;
      targetU[i] = clamp(Number(p.target?.u) || 0.5, 0, 1);
      targetV[i] = clamp(Number(p.target?.v) || 0.5, 0, 1);

      const baseBarCol = barBaseColors[bIdx] || [11, 73, 182];
      const toneShift = (lVal - 0.36) * 34;
      tr[i] = clamp(Math.round(baseBarCol[0] + toneShift * 0.7), 0, 255);
      tg[i] = clamp(Math.round(baseBarCol[1] + toneShift * 0.85), 0, 255);
      tb[i] = clamp(Math.round(baseBarCol[2] + toneShift), 0, 255);
      dstColorCss[i] = rgbString(tr[i], tg[i], tb[i]);

      const s1 = clamp(Number(p.seed) || 0.5, 0.0001, 0.9999);
      seed1[i] = s1;
      seed2[i] = fract(Math.sin(s1 * 127.1 + i * 0.137) * 43758.5453);
      seed3[i] = fract(Math.sin(s1 * 311.7 + i * 0.293) * 24634.6345);
      delays[i] = clamp(Number(p.delay) || 0, 0, 0.22);

      // Core facial & hand regions stay 100% populated across responsive viewports
      const inFaceCore = nx >= 0.31 && nx <= 0.68 && ny >= 0.14 && ny <= 0.58;
      const inHandsCore = ny >= 0.68 && ((nx >= 0.27 && nx <= 0.49) || (nx >= 0.57 && nx <= 0.77)) && lVal > 0.28;
      isCoreFace[i] = inFaceCore || inHandsCore ? 1 : 0;
      activeMask[i] = 1;
    }

    // Secondary Layer A: Hairline & inner-collar pure-ASCII contour cells sampled from the real source photograph
    // Never modifies the 3,765 primary portrait particles; detaches cleanly on scroll.
    let contourParticles = [];
    function loadContourCellsFromPhoto() {
      const img = new Image();
      img.decoding = "async";
      img.src = PHOTO_URL;
      img.onload = () => {
        try {
          const off = document.createElement("canvas");
          off.width = gridCols;
          off.height = gridRows;
          const octx = off.getContext("2d", { willReadFrequently: true });
          if (!octx) return;
          octx.drawImage(img, 0, 0, gridCols, gridRows);
          const pixels = octx.getImageData(0, 0, gridCols, gridRows).data;
          const items = [];
          for (let r = 0; r < gridRows; r++) {
            const ny = r / (gridRows - 1);
            for (let c = 0; c < gridCols; c++) {
              if (occupiedCells[r * gridCols + c]) continue;
              const nx = c / (gridCols - 1);
              const hairDistSq = Math.pow((nx - 0.493) / 0.136, 2) + Math.pow((ny - 0.242) / 0.124, 2);
              const inHair = hairDistSq <= 1.0;
              const inTorso = ny >= 0.44 && ny <= 0.99 && Math.abs(nx - 0.50) <= 0.13 + (ny - 0.44) * 0.48;
              if (!inHair && !inTorso) continue;

              const idx = (r * gridCols + c) * 4;
              const pr = pixels[idx];
              const pg = pixels[idx + 1];
              const pb = pixels[idx + 2];
              const pLum = (0.2126 * pr + 0.7152 * pg + 0.0722 * pb) / 255;
              if (pLum >= 0.126) continue;

              const s = fract(Math.sin((r * 97 + c * 31) * 12.9898) * 43758.5453);
              let glyph = ":";
              let color = "rgb(26,38,29)";
              if (inHair) {
                glyph = hairDistSq > 0.76 ? "+" : (pLum < 0.068 ? "#" : "+");
                color = "rgb(24,26,30)";
              }
              items.push({
                char: glyph,
                nx,
                ny,
                docX: 0,
                docY: 0,
                color,
                isHair: inHair,
                seed: s,
                seed2: fract(s * 73.19 + 0.31),
                delay: 0.02 + s * 0.13
              });
            }
          }
          contourParticles = items;
          updateContourPositions();
          requestRender();
        } catch (_e) {
          // Non-fatal enhancement
        }
      };
    }

    // Secondary Layer B: Semantic Hero Heading & Supporting Text Disintegration Fragments
    let headingFragments = [];
    let headingDocRect = null;

    function measureHeadingFragments(scrollX, scrollY) {
      headingFragments = [];
      if (!headingEl) return;
      const hRect = headingEl.getBoundingClientRect();
      if (hRect.width < 10 || hRect.height < 10) return;

      headingDocRect = {
        left: hRect.left + scrollX,
        top: hRect.top + scrollY,
        width: hRect.width,
        height: hRect.height
      };

      const range = document.createRange();
      const walker = document.createTreeWalker(headingEl, NodeFilter.SHOW_TEXT);
      let charOrder = 0;
      let textNode;

      while ((textNode = walker.nextNode())) {
        const str = textNode.nodeValue || "";
        const parentEl = textNode.parentElement || headingEl;
        const style = window.getComputedStyle(parentEl);
        const isAccent = parentEl.classList.contains("accent");
        const fontSize = parseFloat(style.fontSize) || 64;
        const colorRgb = isAccent ? [11, 73, 182] : [17, 17, 17];

        for (let i = 0; i < str.length; i++) {
          const ch = str[i];
          if (!ch.trim()) continue;
          range.setStart(textNode, i);
          range.setEnd(textNode, i + 1);
          const rect = range.getBoundingClientRect();
          if (!rect.width || !rect.height) continue;

          const cx = rect.left + scrollX + rect.width * 0.5;
          const cy = rect.top + scrollY + rect.height * 0.52;
          const nx = clamp((cx - headingDocRect.left) / headingDocRect.width, 0, 1);
          const ny = clamp((cy - headingDocRect.top) / headingDocRect.height, 0, 1);

          // Coupled with diagonal clip-path plane: 0.55*nx + 0.45*ny = C
          // C sweeps from 1.03 at progress=0.10 down to -0.02 at progress=0.36
          const planeVal = 0.55 * nx + 0.45 * ny;
          const sweepNorm = clamp((1.03 - planeVal) / 1.05, 0, 1);
          const detachProgress = 0.10 + sweepNorm * 0.26;
          const s1 = fract(Math.sin((charOrder + 1) * 91.73) * 43758.5453);
          const s2 = fract(Math.sin((charOrder + 1) * 213.17) * 19743.231);

          // Main serif letter fragment
          headingFragments.push({
            char: ch,
            isPrimaryGlyph: true,
            docX: cx,
            docY: cy,
            fontSize,
            r: colorRgb[0],
            g: colorRgb[1],
            b: colorRgb[2],
            detachAt: detachProgress,
            seed1: s1,
            seed2: s2,
            barIdx: charOrder % 3
          });

          // 3 ASCII sub-shards inside the large serif letter bounding box that merge into the ASCII stream
          const shardCount = window.innerWidth <= 680 ? 2 : 3;
          for (let sh = 0; sh < shardCount; sh++) {
            const hs1 = fract(s1 * (sh + 2.37) * 17.31);
            const hs2 = fract(s2 * (sh + 3.19) * 29.47);
            headingFragments.push({
              char: SUB_GLYPHS[(charOrder + sh) % SUB_GLYPHS.length],
              isPrimaryGlyph: false,
              docX: cx + (hs1 - 0.5) * rect.width * 0.65,
              docY: cy + (hs2 - 0.5) * rect.height * 0.55,
              fontSize: Math.max(11, fontSize * 0.22),
              r: colorRgb[0],
              g: colorRgb[1],
              b: colorRgb[2],
              detachAt: detachProgress + 0.008 * sh,
              seed1: hs1,
              seed2: hs2,
              barIdx: (charOrder + sh) % 3
            });
          }

          charOrder++;
        }
      }

      // Also sample sparse ASCII fragments from overline & subtitle as they clip into the corridor
      if (overlineEl && window.innerWidth > 680) {
        const oRect = overlineEl.getBoundingClientRect();
        const oText = (overlineEl.textContent || "").trim();
        const step = Math.max(2, Math.floor(oText.length / 14));
        for (let k = 0; k < oText.length; k += step) {
          const ch = oText[k];
          if (!ch || !ch.trim()) continue;
          const frac = k / Math.max(1, oText.length - 1);
          const s1 = fract(Math.sin((k + 7) * 53.1) * 43758.5);
          headingFragments.push({
            char: ch,
            isPrimaryGlyph: false,
            docX: oRect.left + scrollX + frac * Math.min(oRect.width, 380),
            docY: oRect.top + scrollY + oRect.height * 0.5,
            fontSize: 10.5,
            r: 102,
            g: 102,
            b: 102,
            detachAt: 0.11 + (1 - frac) * 0.16,
            seed1: s1,
            seed2: fract(s1 * 41.7),
            barIdx: k % 3
          });
        }
      }
    }

    // Create Canvas 2D layer (strictly decorative; semantic HTML holds all accessible content)
    const canvas = document.createElement("canvas");
    canvas.className = "cgpa-morph-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isReducedMotion = reducedMotionQuery.matches;

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let sourceRectDoc = { left: 0, top: 0, width: 400, height: 400, cellW: 4, cellH: 7.4 };
    let targetFigureDoc = { left: 0, top: 900, width: 800, height: 280 };
    let barRectsDoc = [
      { left: 0, top: 950, width: 400, height: 38 },
      { left: 0, top: 1010, width: 320, height: 38 },
      { left: 0, top: 1070, width: 360, height: 38 }
    ];
    let scrollEnd = 720;
    let currentProgress = 0;
    let currentPhase = "hold-source";
    let activeParticleCount = count;
    let rafId = 0;
    let ambientStart = performance.now();

    function mountCanvasForMode() {
      if (isReducedMotion) {
        document.body.classList.remove("cgpa-morph-active");
        canvas.style.position = "absolute";
        canvas.style.inset = "0";
        canvas.style.zIndex = "2";
        if (canvas.parentElement !== sourceRegion) {
          sourceRegion.appendChild(canvas);
        }
        resetHeroTypographyClipping();
        resetBarRevealProperties(1, 1);
      } else {
        document.body.classList.add("cgpa-morph-active");
        canvas.style.position = "fixed";
        canvas.style.inset = "0";
        canvas.style.zIndex = "45";
        if (canvas.parentElement !== document.body) {
          document.body.appendChild(canvas);
        }
      }
      document.body.classList.add("cgpa-morph-ready");
    }

    function resetHeroTypographyClipping() {
      if (headingEl) headingEl.style.clipPath = "";
      if (overlineEl) overlineEl.style.clipPath = "";
      if (subtitleEl) subtitleEl.style.clipPath = "";
      if (colophonEl) colophonEl.style.opacity = "";
    }

    function resetBarRevealProperties(barVal, labelVal) {
      for (let b = 0; b < barDomByIndex.length; b++) {
        const el = barDomByIndex[b];
        if (!el) continue;
        el.style.setProperty("--bar-reveal", barVal.toFixed(3));
        el.style.setProperty("--label-reveal", labelVal.toFixed(3));
      }
    }

    function updateContourPositions() {
      const cw = sourceRectDoc.cellW;
      const ch = sourceRectDoc.cellH;
      const spanW = Math.max(1, sourceRectDoc.width - cw);
      const spanH = Math.max(1, sourceRectDoc.height - ch);
      const baseX = sourceRectDoc.left + cw * 0.5;
      const baseY = sourceRectDoc.top + ch * 0.5;
      for (let i = 0; i < contourParticles.length; i++) {
        const cp = contourParticles[i];
        cp.docX = baseX + cp.nx * spanW;
        cp.docY = baseY + cp.ny * spanH;
      }
    }

    function measureGeometry() {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const scrollX = window.scrollX || window.pageXOffset || 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;

      const sRect = sourceRegion.getBoundingClientRect();
      const sWidth = Math.max(120, sRect.width);
      const sHeight = Math.max(120, sRect.height);
      const cellW = sWidth / gridCols;
      const cellH = sHeight / gridRows;

      sourceRectDoc = {
        left: sRect.left + scrollX,
        top: sRect.top + scrollY,
        width: sWidth,
        height: sHeight,
        cellW,
        cellH
      };

      if (isReducedMotion) {
        canvas.width = Math.round(sWidth * dpr);
        canvas.height = Math.round(sHeight * dpr);
        canvas.style.width = `${sWidth}px`;
        canvas.style.height = `${sHeight}px`;
      } else {
        canvas.width = Math.round(viewportW * dpr);
        canvas.height = Math.round(viewportH * dpr);
        canvas.style.width = `${viewportW}px`;
        canvas.style.height = `${viewportH}px`;
      }

      const tRect = targetFigure.getBoundingClientRect();
      targetFigureDoc = {
        left: tRect.left + scrollX,
        top: tRect.top + scrollY,
        width: tRect.width,
        height: tRect.height
      };

      // Measure actual rendered .cgpa-fill elements via getBoundingClientRect()
      barRectsDoc = barDomByIndex.map(el => {
        if (!el) return { left: targetFigureDoc.left, top: targetFigureDoc.top, width: 300, height: 36 };
        const r = el.getBoundingClientRect();
        return {
          left: r.left + scrollX,
          top: r.top + scrollY,
          width: Math.max(40, r.width),
          height: Math.max(20, r.height)
        };
      });

      // Responsive particle density scaling while keeping core face features 100% sharp
      const densityThreshold = viewportW <= 680 ? 0.54 : viewportW <= 960 ? 0.76 : 1.0;
      const baseX = sourceRectDoc.left + cellW * 0.5;
      const baseY = sourceRectDoc.top + cellH * 0.5;
      const spanW = Math.max(1, sWidth - cellW);
      const spanH = Math.max(1, sHeight - cellH);

      let active = 0;
      for (let i = 0; i < count; i++) {
        srcDocX[i] = baseX + normX[i] * spanW;
        srcDocY[i] = baseY + normY[i] * spanH;

        const bRect = barRectsDoc[barIndices[i]] || barRectsDoc[0];
        dstDocX[i] = bRect.left + targetU[i] * bRect.width;
        dstDocY[i] = bRect.top + targetV[i] * bRect.height;

        const keep = densityThreshold >= 1.0 || isCoreFace[i] === 1 || seed1[i] <= densityThreshold ? 1 : 0;
        activeMask[i] = keep;
        active += keep;
      }
      activeParticleCount = active;

      updateContourPositions();
      if (!isReducedMotion) {
        measureHeadingFragments(scrollX, scrollY);
      }

      // Compute scroll range so 100% lands right when all 3 CGPA bars sit squarely in view
      const targetCenterDocY = (barRectsDoc[0].top + barRectsDoc[barRectsDoc.length - 1].top + barRectsDoc[0].height) * 0.5;
      const desiredViewportAnchor = viewportW <= 680 ? viewportH * 0.48 : viewportH * 0.46;
      const maxDocScroll = Math.max(1, document.documentElement.scrollHeight - viewportH);
      scrollEnd = clamp(targetCenterDocY - desiredViewportAnchor, 360, maxDocScroll);
    }

    function getTimelinePhase(p) {
      if (p < 0.10) return "hold-source";
      if (p < 0.25) return "detach";
      if (p < 0.45) return "disperse";
      if (p < 0.60) return "travel";
      if (p < 0.80) return "converge";
      if (p < 0.95) return "reconstruct";
      return "settle";
    }

    function getPhaseLabel(phase) {
      switch (phase) {
        case "hold-source": return "SCROLL → ACADEMIC RECORD";
        case "detach": return "10–25% · GLYPH DETACHMENT";
        case "disperse": return "25–45% · ORGANIC DISINTEGRATION";
        case "travel": return "45–60% · PARTICLE DISPERSION";
        case "converge": return "60–80% · CONVERGING ON BARS";
        case "reconstruct": return "80–95% · BAR RECONSTRUCTION";
        default: return "95–100% · RECORD RECONSTRUCTED";
      }
    }

    function renderStaticReducedMotion() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, sourceRectDoc.width, sourceRectDoc.height);

      const fontSize = Math.max(7.5, sourceRectDoc.cellH * 1.02);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 ${fontSize.toFixed(2)}px ${FONT_STACK}`;

      const ox = sourceRectDoc.left;
      const oy = sourceRectDoc.top;

      for (let i = 0; i < contourParticles.length; i++) {
        const cp = contourParticles[i];
        ctx.fillStyle = cp.color;
        ctx.fillText(cp.char, cp.docX - ox, cp.docY - oy);
      }

      for (let i = 0; i < count; i++) {
        if (!activeMask[i]) continue;
        ctx.fillStyle = srcColorCss[i];
        ctx.fillText(chars[i], srcDocX[i] - ox, srcDocY[i] - oy);
      }
    }

    function applyHeroDisintegrationClipping(progress) {
      if (!headingEl) return;

      // Progressive diagonal polygon erosion on H1 (0.10 -> 0.36), never a generic opacity fade
      if (progress <= 0.10) {
        headingEl.style.clipPath = "";
      } else if (progress >= 0.36) {
        headingEl.style.clipPath = "polygon(0% 0%, 0% 0%, 0% 0%)";
      } else {
        const sweep = clamp((progress - 0.10) / 0.26, 0, 1);
        const c = 1.03 - sweep * 1.05;
        const poly = clipUnitSquare(0.55, 0.45, c);
        headingEl.style.clipPath = polygonToCss(poly);
      }

      // Overline and subtitle erode cleanly from right-to-left & bottom-to-top into the corridor
      if (overlineEl) {
        if (progress <= 0.10) {
          overlineEl.style.clipPath = "";
        } else {
          const insetRight = clamp(((progress - 0.10) / 0.22) * 100, 0, 100);
          overlineEl.style.clipPath = `inset(0% ${insetRight.toFixed(1)}% 0% 0%)`;
        }
      }

      if (subtitleEl) {
        if (progress <= 0.13) {
          subtitleEl.style.clipPath = "";
        } else {
          const cut = clamp(((progress - 0.13) / 0.28) * 100, 0, 100);
          subtitleEl.style.clipPath = `inset(0% ${(cut * 0.65).toFixed(1)}% ${(cut * 0.45).toFixed(1)}% 0%)`;
        }
      }

      if (colophonEl) {
        const colFade = 1 - smoothstep(0.10, 0.28, progress);
        colophonEl.style.opacity = colFade.toFixed(3);
      }
    }

    function renderInteractiveFrame(now) {
      rafId = 0;
      if (isReducedMotion) {
        renderStaticReducedMotion();
        return;
      }

      const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      const progress = clamp(scrollY / scrollEnd, 0, 1);
      currentProgress = progress;
      currentPhase = getTimelinePhase(progress);

      // Update corridor telemetry & semantic HTML bar consolidation
      if (corridorProgressEl) {
        corridorProgressEl.style.setProperty("--morph-progress", progress.toFixed(4));
      }
      if (corridorStateEl) {
        const nextLabel = getPhaseLabel(currentPhase);
        if (corridorStateEl.textContent !== nextLabel) {
          corridorStateEl.textContent = nextLabel;
        }
      }

      applyHeroDisintegrationClipping(progress);

      // HTML bars remain transparent while particles assemble them, then become dominant in 80–98%
      const barReveal = smoothstep(0.79, 0.965, progress);
      const labelReveal = smoothstep(0.84, 0.975, progress);
      resetBarRevealProperties(barReveal, labelReveal);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, viewportW, viewportH);

      // Early exit if user has scrolled completely past the settled CGPA bars
      const lowestBarBottomViewportY = barRectsDoc[barRectsDoc.length - 1].top + barRectsDoc[barRectsDoc.length - 1].height - scrollY;
      if (progress >= 0.999 && lowestBarBottomViewportY < -32) {
        return;
      }

      // Ambient idle movement ONLY at the top when page is at rest (0–8%);
      // strictly zero when stopped anywhere inside the scroll transition!
      const idleWeight = smoothstep(0.08, 0.0, progress);
      const elapsedSec = (now - ambientStart) * 0.001;

      const srcFontSize = clamp(sourceRectDoc.cellH * 1.03, 7.2, 16.5);
      const dstFontSize = viewportW <= 680 ? 8.2 : 9.4;
      const spreadRangeX = Math.min(viewportW * 0.32, 310);
      const waveRangeX = Math.min(viewportW * 0.14, 135);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // 1. Secondary Layer A: Hair & Collar ASCII contour glyphs (detach & dissolve 0.10 -> 0.62)
      if (progress < 0.64 && contourParticles.length) {
        ctx.font = `600 ${srcFontSize.toFixed(2)}px ${FONT_STACK}`;
        for (let i = 0; i < contourParticles.length; i++) {
          const cp = contourParticles[i];
          const startP = 0.10 + cp.delay * 0.65;
          const local = clamp((progress - startP) / 0.48, 0, 1);
          const alpha = 1 - smoothstep(0.38, 0.96, local);
          if (alpha <= 0.015) continue;

          let dx = cp.docX;
          let dy = cp.docY - scrollY;

          if (idleWeight > 0.01) {
            const pulse = Math.sin(elapsedSec * 1.3 + cp.seed * 37.0);
            if (pulse > 0.85) {
              dx += Math.cos(elapsedSec * 1.7 + cp.seed2 * 19.0) * 0.45 * idleWeight;
              dy += Math.sin(elapsedSec * 1.5 + cp.seed * 23.0) * 0.45 * idleWeight;
            }
          }

          if (local > 0) {
            const ease = local * local;
            dx += ((cp.seed - 0.5) * spreadRangeX * 0.85 + Math.sin(local * 5.2 + cp.seed2 * 6.28) * 34) * local;
            dy += ease * 260 + Math.sin(local * Math.PI) * (25 + cp.seed2 * 45);
          }

          if (dy < -24 || dy > viewportH + 24) continue;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = cp.color;
          ctx.fillText(cp.char, dx, dy);
        }
        ctx.globalAlpha = 1;
      }

      // 2. Secondary Layer B: Hero Heading & Overline Disintegrating Glyph Fragments
      if (progress > 0.10 && progress < 0.78 && headingFragments.length) {
        for (let i = 0; i < headingFragments.length; i++) {
          const hf = headingFragments[i];
          if (progress < hf.detachAt) continue;

          const span = 0.54;
          const local = clamp((progress - hf.detachAt) / span, 0, 1);
          if (local >= 1) continue;

          const bRect = barRectsDoc[hf.barIdx] || barRectsDoc[0];
          const targetX = bRect.left + (0.12 + hf.seed1 * 0.76) * bRect.width;
          const targetY = bRect.top + bRect.height * 0.5;

          const ease = quinticInOut(local);
          const bell = Math.sin(Math.PI * local);

          // Drift toward portrait stream & transition corridor before fading into the incoming bar field
          const corridorPullX = lerp(hf.docX, sourceRectDoc.left + sourceRectDoc.width * 0.28, bell * 0.42);
          const baseX = lerp(corridorPullX, targetX, ease);
          const baseY = lerp(hf.docY, targetY, ease);

          const driftX = ((hf.seed1 - 0.5) * 150 + Math.sin(local * 6.0 + hf.seed2 * 6.283) * 42) * bell;
          const gravityY = Math.sin(local * Math.PI * 0.82) * (42 + hf.seed2 * 70);

          const vx = baseX + driftX;
          const vy = baseY + gravityY - scrollY;
          if (vy < -80 || vy > viewportH + 80 || vx < -80 || vx > viewportW + 80) continue;

          const alpha = (1 - smoothstep(0.45, 0.98, local)) * (hf.isPrimaryGlyph ? 0.92 : 0.78);
          if (alpha <= 0.015) continue;

          const curSize = lerp(hf.fontSize, dstFontSize, smoothstep(0.0, 0.62, local));
          const rot = (hf.seed2 - 0.5) * 1.15 * bell;
          const colMix = smoothstep(0.15, 0.72, local);
          const barCol = barBaseColors[hf.barIdx] || [11, 73, 182];
          const cr = lerp(hf.r, barCol[0], colMix);
          const cg = lerp(hf.g, barCol[1], colMix);
          const cb = lerp(hf.b, barCol[2], colMix);

          const cos = Math.cos(rot) * dpr;
          const sin = Math.sin(rot) * dpr;
          ctx.setTransform(cos, sin, -sin, cos, vx * dpr, vy * dpr);
          ctx.globalAlpha = alpha;
          ctx.font = hf.isPrimaryGlyph && local < 0.42
            ? `700 ${curSize.toFixed(1)}px ${SERIF_STACK}`
            : `600 ${curSize.toFixed(1)}px ${FONT_STACK}`;
          ctx.fillStyle = rgbString(cr, cg, cb);
          ctx.fillText(hf.char, 0, 0);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalAlpha = 1;
      }

      // 3. Primary Particle System: 3,765 Portrait ASCII Characters -> Reconstructed CGPA Bars
      // Fast path when completely intact at top (0–10%)
      if (progress <= 0.10) {
        ctx.font = `600 ${srcFontSize.toFixed(2)}px ${FONT_STACK}`;
        for (let i = 0; i < count; i++) {
          if (!activeMask[i]) continue;
          let vx = srcDocX[i];
          let vy = srcDocY[i] - scrollY;
          if (vy < -20 || vy > viewportH + 20) continue;

          let glyph = chars[i];
          let alpha = 1;

          if (idleWeight > 0.01) {
            const wave = Math.sin(elapsedSec * 1.15 + seed1[i] * 53.0);
            if (wave > 0.86) {
              const amp = (wave - 0.86) * 4.2 * idleWeight;
              vx += Math.cos(elapsedSec * 1.6 + seed2[i] * 31.0) * amp;
              vy += Math.sin(elapsedSec * 1.4 + seed3[i] * 29.0) * amp;
              alpha = 1 - 0.12 * idleWeight * seed3[i];
              if (!isCoreFace[i] && wave > 0.955) {
                glyph = altChars[i];
              }
            }
          }

          ctx.globalAlpha = alpha;
          ctx.fillStyle = srcColorCss[i];
          ctx.fillText(glyph, vx, vy);
        }
        ctx.globalAlpha = 1;

        if (idleWeight > 0.05 && document.visibilityState === "visible") {
          rafId = window.requestAnimationFrame(renderInteractiveFrame);
        }
        return;
      }

      // Fast path when settled inside CGPA bars (>= 98.5%)
      if (progress >= 0.985) {
        ctx.font = `700 ${dstFontSize.toFixed(2)}px ${FONT_STACK}`;
        // Subtle settled ASCII weave visible inside the dominant semantic HTML bars
        for (let i = 0; i < count; i++) {
          if (!activeMask[i]) continue;
          // Subsample settled overlay slightly so bars stay crisp and legible
          if (seed2[i] > 0.58) continue;
          const vx = dstDocX[i];
          const vy = dstDocY[i] - scrollY;
          if (vy < -20 || vy > viewportH + 20) continue;

          const inScoreBadge = targetU[i] > 0.85 && targetV[i] > 0.16 && targetV[i] < 0.84;
          ctx.globalAlpha = inScoreBadge ? 0.12 : 0.24;
          ctx.fillStyle = !inScoreBadge && lum[i] > 0.45 ? "rgba(248,248,246,0.88)" : dstColorCss[i];
          ctx.fillText(chars[i], vx, vy);
        }
        ctx.globalAlpha = 1;
        return;
      }

      // Active Scroll-Scrubbed Transformation (10% -> 98.5%)
      // Every particle preserves its original glyph and moves along its deterministic curved trajectory
      const baseFontSize = lerp(srcFontSize, dstFontSize, smoothstep(0.45, 0.88, progress));
      ctx.font = `600 ${baseFontSize.toFixed(2)}px ${FONT_STACK}`;

      for (let i = 0; i < count; i++) {
        if (!activeMask[i]) continue;

        // Map individual delay (0..0.18) + subtle radial detachment order into [0.10, 0.97]
        const radial = Math.hypot(normX[i] - 0.49, normY[i] - 0.36);
        const edgeLead = clamp((0.62 - radial) * 0.035, 0, 0.025);
        const startP = 0.10 + delays[i] * 0.68 + edgeLead;
        const endP = 0.835 + delays[i] * 0.74;
        const raw = clamp((progress - startP) / (endP - startP), 0, 1);

        if (raw <= 0) {
          const vy0 = srcDocY[i] - scrollY;
          if (vy0 < -20 || vy0 > viewportH + 20) continue;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.globalAlpha = 1;
          ctx.fillStyle = srcColorCss[i];
          ctx.fillText(chars[i], srcDocX[i], vy0);
          continue;
        }

        const sx = srcDocX[i];
        const sy = srcDocY[i];
        const tx = dstDocX[i];
        const ty = dstDocY[i];

        const ease = quinticInOut(raw);
        const bell = Math.sin(Math.PI * raw);
        const dispersion = Math.pow(bell, 1.12);

        // Curved cubic-like trajectory: horizontal drift, harmonic swirl, and gravity-like downward arc
        const s1 = seed1[i];
        const s2 = seed2[i];
        const s3 = seed3[i];

        const lateralSpread = (s1 - 0.5) * 2.0 * spreadRangeX;
        const swirlWave = Math.sin(raw * Math.PI * 2.15 + s2 * 6.28318) * waveRangeX * (0.45 + s3 * 0.55);
        const gravityDrop = Math.sin(raw * Math.PI * 0.82) * (36 + s3 * 94) * bell;

        const docX = lerp(sx, tx, ease) + (lateralSpread + swirlWave) * dispersion;
        const docY = lerp(sy, ty, ease) + gravityDrop;

        const vx = docX;
        const vy = docY - scrollY;
        if (vy < -32 || vy > viewportH + 32 || vx < -32 || vx > viewportW + 32) continue;

        // Scale, rotation, opacity, and colour interpolation
        const rot = (s2 - 0.5) * 1.18 * dispersion;
        const scale = 1.0 + (s3 - 0.5) * 0.36 * dispersion;

        // Settle opacity eases smoothly as semantic HTML bar fill consolidates (0.86 -> 1.0)
        let alpha = 1.0 - 0.14 * dispersion;
        if (raw > 0.88) {
          const settleMix = smoothstep(0.88, 1.0, raw) * barReveal;
          if (s2 > 0.58) {
            alpha *= 1.0 - settleMix;
          } else {
            alpha = lerp(alpha, 0.25, settleMix);
          }
        }
        if (alpha <= 0.02) continue;

        const colorMix = smoothstep(0.24, 0.76, raw);
        let fillStyle;
        if (colorMix <= 0.001) {
          fillStyle = srcColorCss[i];
        } else if (colorMix >= 0.999) {
          // Subtle lightened ASCII highlights when settling onto solid bar fills (avoiding score numeral zone)
          const inScoreBadge = targetU[i] > 0.85 && targetV[i] > 0.16 && targetV[i] < 0.84;
          if (!inScoreBadge && raw > 0.90 && lum[i] > 0.45 && barReveal > 0.5) {
            const hiMix = smoothstep(0.90, 1.0, raw) * barReveal;
            fillStyle = rgbString(
              lerp(tr[i], 244, hiMix),
              lerp(tg[i], 246, hiMix),
              lerp(tb[i], 244, hiMix)
            );
          } else {
            fillStyle = dstColorCss[i];
          }
        } else {
          fillStyle = rgbString(
            lerp(sr[i], tr[i], colorMix),
            lerp(sg[i], tg[i], colorMix),
            lerp(sb[i], tb[i], colorMix)
          );
        }

        const cos = Math.cos(rot) * scale * dpr;
        const sin = Math.sin(rot) * scale * dpr;
        ctx.setTransform(cos, sin, -sin, cos, vx * dpr, vy * dpr);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fillStyle;
        ctx.fillText(chars[i], 0, 0);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
    }

    function requestRender() {
      if (isReducedMotion) {
        renderStaticReducedMotion();
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderInteractiveFrame);
      }
    }

    let resizeRaf = 0;
    function scheduleRemeasure() {
      if (resizeRaf) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        measureGeometry();
        requestRender();
      });
    }

    // Initialize mode, observers, and event listeners
    mountCanvasForMode();
    measureGeometry();
    loadContourCellsFromPhoto();
    requestRender();

    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", scheduleRemeasure, { passive: true });

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(scheduleRemeasure);
      ro.observe(sourceRegion);
      ro.observe(targetFigure);
      if (headingEl) ro.observe(headingEl);
      ro.observe(document.documentElement);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRemeasure).catch(() => {});
    }

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") requestRender();
    });

    const handleReducedMotionChange = event => {
      isReducedMotion = Boolean(event.matches);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      mountCanvasForMode();
      measureGeometry();
      requestRender();
    };
    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", handleReducedMotionChange);
    } else if (typeof reducedMotionQuery.addListener === "function") {
      reducedMotionQuery.addListener(handleReducedMotionChange);
    }

    // Diagnostic inspection hook for verification
    window.__CGPA_MORPH__ = {
      getState: () => ({
        ready: true,
        reducedMotion: isReducedMotion,
        progress: Number(currentProgress.toFixed(4)),
        phase: currentPhase,
        scrollEnd: Math.round(scrollEnd),
        totalParticles: count,
        activeParticles: activeParticleCount,
        contourParticles: contourParticles.length,
        headingFragments: headingFragments.length,
        bars: barDomByIndex.map((el, idx) => ({
          id: el?.dataset.barId,
          widthStyle: el?.style.width,
          rect: barRectsDoc[idx]
        }))
      })
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMorph, { once: true });
  } else {
    initMorph();
  }
})();
