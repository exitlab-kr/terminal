(() => {
  const CFG = window.EXITLAB_CONFIG;
  const app = document.getElementById("app");
  const params = new URLSearchParams(window.location.search);
  const terminalId = (params.get("id") || "").trim().toLowerCase();
  const endingParam = (params.get("ending") || "true").trim().toLowerCase();

  // Optional Free Analytics (GA4) — uses static gtag from index.html if present, or loads dynamically
  function initAnalytics() {
    const mid = (CFG.ga4MeasurementId || "").trim();
    if (!mid || typeof window.gtag === "function") return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(mid)}`;
    document.head.appendChild(s);
    window.gtag("js", new Date());
    window.gtag("config", mid, { page_title: `EXIT LAB ${terminalId || "hub"}` });
  }

  function trackEvent(eventName, eventParams = {}) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, eventParams);
    }
  }

  initAnalytics();
  document.addEventListener("click", (ev) => {
    const itchLink = ev.target && ev.target.closest ? ev.target.closest("[data-itch-source]") : null;
    if (itchLink) {
      trackEvent("itch_cta_click", {
        source: itchLink.getAttribute("data-itch-source") || "web_terminal",
        project: "infinite_room_escape",
        terminal_id: terminalId || "hub",
      });
    }
  });
  trackEvent("terminal_open", {
    terminal_id: terminalId || "hub",
    utm_source: params.get("utm_source") || "direct",
    utm_medium: params.get("utm_medium") || "none",
    utm_campaign: params.get("utm_campaign") || "none",
  });

  // =========================================================================
  // CASE STAMP ARCHIVE (localStorage — zero-cost episode backlog retention)
  // =========================================================================
  const STAMP_KEY = "exitlab_clear_stamps_v1";

  function loadStamps() {
    try {
      return JSON.parse(localStorage.getItem(STAMP_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function recordClearStamp(epKey, rank) {
    try {
      const stamps = loadStamps();
      if (stamps[epKey] === "hidden" && rank !== "hidden") return;
      stamps[epKey] = rank;
      localStorage.setItem(STAMP_KEY, JSON.stringify(stamps));
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }

  function buildStampArchiveHtml(currentEpKey = "") {
    const stamps = loadStamps();
    const ep01Url = CFG.ep01 && CFG.ep01.youtubeIds && CFG.ep01.youtubeIds.N0_INTRO
      ? `https://youtu.be/${CFG.ep01.youtubeIds.N0_INTRO}`
      : CFG.channelUrl;
    const ep05Released = !(CFG.ep05 && CFG.ep05.releaseAt) || Date.now() >= Date.parse(CFG.ep05.releaseAt);
    const ep07Released = !(CFG.ep07 && CFG.ep07.releaseAt) || Date.now() >= Date.parse(CFG.ep07.releaseAt);
    const ep07Block = (ep07Intro && ep07Released)
      ? `
        <div class="hub-section-title">EP.07 — 폐쇄된 야간 종합병원: 제4병동 MRI실</div>
        <div class="hub-list">
          <a class="hub-item" href="${ep07Intro}" target="_blank" rel="noopener">
            <div>
              <div class="hub-item-title">▶ EP.07 유튜브 본편 시작하기</div>
              <div class="hub-item-sub">꺼지지 않은 MRI 자석과 지하 2층 제4병동 1인칭 방탈출</div>
            </div>
            <span class="hub-tag">PLAY</span>
          </a>
          <a class="hub-item" href="?id=ep07_mri">
            <div>
              <div class="hub-item-title">제4병동 EMR · MRI 안전 제어 v2.1</div>
              <div class="hub-item-sub">자석 안전 해제 · 지하 2층 비상구 개방 및 비공개 의무기록 단말기</div>
            </div>
            <span class="hub-tag">EMR</span>
          </a>
        </div>
      `
      : "";

    const ep06Released = !(CFG.ep06 && CFG.ep06.releaseAt) || Date.now() >= Date.parse(CFG.ep06.releaseAt);
    const catalog = [
      { key: "ep01", code: "EP.01", title: "자정의 404호", url: ep01Url, pilot: true },
      { key: "ep02", code: "EP.02", title: "0번 승강장", url: getYoutubeUrl("N0_INTRO", "ep02") },
      { key: "ep03", code: "EP.03", title: "13층 엘리베이터", url: getYoutubeUrl("N0_INTRO", "ep03") },
      { key: "ep04", code: "EP.04", title: "고시원 302호", url: getYoutubeUrl("N0_INTRO", "ep04") },
      { key: "ep05", code: "EP.05", title: "비디오 대여점", url: (ep05Released || currentEpKey === "ep05") ? getYoutubeUrl("N0_INTRO", "ep05") : null },
      { key: "ep06", code: "EP.06", title: "학교 방송실", url: (ep06Released || currentEpKey === "ep06") ? (getYoutubeUrl("N0_INTRO", "ep06") || (currentEpKey === "ep06" ? CFG.channelUrl : null)) : null },
    ].filter((ep) => Boolean(ep.url));

    const solvedCount = catalog.filter((ep) => Boolean(stamps[ep.key])).length;
    const chips = catalog.map((ep) => {
      const st = stamps[ep.key];
      const cls = st === "hidden" ? "hidden-clear" : st === "true" ? "cleared" : "";
      const badge = st === "hidden" ? "HIDDEN S+" : st === "true" ? "CLEAR ✓" : (ep.pilot ? "PLAY ▶" : "UNSOLVED");
      const sub = ep.key === currentEpKey
        ? "방금 해결한 사건"
        : st
          ? "다시 플레이하기 ▶"
          : "유튜브 본편 도전 ▶";
      return `
        <a class="stamp-chip ${cls}" href="${ep.url}" target="_blank" rel="noopener">
          <div class="stamp-ep">
            <span>${ep.code}</span>
            <span class="stamp-status">${badge}</span>
          </div>
          <div class="stamp-title">${ep.title}</div>
          <div class="stamp-sub">${sub}</div>
        </a>
      `;
    }).join("");

    const gamebookUrl = "https://exitlab-gamebook.poemcat.workers.dev/?utm_source=web_terminal&utm_medium=stamp_archive&utm_campaign=gamebook_hub";
    const itchUrl = "https://draftzerogames.itch.io/infinite-room-escape?utm_source=web_terminal&utm_medium=stamp_archive&utm_campaign=infinite_room_v010";
    return `
      <div class="stamp-panel">
        <div class="stamp-head">
          <span>CASE STAMP ARCHIVE</span>
          <strong>해결 스탬프 ${solvedCount} / ${catalog.length}</strong>
        </div>
        <div class="stamp-grid">${chips}</div>
        <a class="gamebook-cross-link" href="${gamebookUrl}" target="_blank" rel="noopener">
          <div class="gamebook-cross-text">
            <span class="gamebook-cross-badge">WEB GAMEBOOK ARCHIVE · EP.01 — EP.04</span>
            <strong>📖 설치 없이 바로 즐기는 EXIT LAB 웹 게임북 4부작 무료 플레이</strong>
            <span>일러스트 · 클릭 핫스팟 · 다회차 멀티 엔딩 아카이브</span>
          </div>
          <span class="gamebook-cross-arrow">▶</span>
        </a>
        <a class="dzg-cross-link" href="${itchUrl}" target="_blank" rel="noopener" data-itch-source="web_terminal_stamp_archive">
          <img class="dzg-cross-thumb" src="./infinite-room.webp" alt="무한 밀실 PC 프로토타입" loading="lazy" />
          <div class="dzg-cross-text">
            <span class="dzg-cross-badge">PC FREE · ITCH.IO</span>
            <strong>무한 밀실</strong>
            <span>공략집 없는 8종 기믹 무한 방탈출</span>
          </div>
          <span class="dzg-cross-pill">PLAY ▶</span>
        </a>
      </div>
    `;
  }

  // Lightweight Web Audio API synth (zero external audio files needed!)
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur = 0.08, type = "sine", vol = 0.12) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function setTheme(themeName) {
    document.body.className = `theme-${themeName}`;
  }

  function setFooterLabel(label) {
    const el = document.getElementById("footer-episode-label");
    if (el) el.textContent = label;
  }

  function getYoutubeUrl(nodeKey, episode = "ep02") {
    const map = episode === "ep06"
      ? (CFG.ep06 && CFG.ep06.youtubeIds)
      : episode === "ep05"
        ? (CFG.ep05 && CFG.ep05.youtubeIds)
        : episode === "ep04"
          ? (CFG.ep04 && CFG.ep04.youtubeIds)
          : episode === "ep03"
            ? (CFG.ep03 && CFG.ep03.youtubeIds)
            : CFG.youtubeIds;
    const vid = (map && map[nodeKey] || "").trim();
    return vid ? `https://youtu.be/${vid}` : null;
  }

  // Client-side SHA-256 (WebCrypto + pure-JS fallback for file:// / non-secure local QA)
  function sha256Fallback(ascii) {
    const rightRotate = (v, amt) => (v >>> amt) | (v << (32 - amt));
    const maxWord = Math.pow(2, 32);
    let result = "";
    const words = [];
    const bytes = new TextEncoder().encode(ascii);
    const bitLen = bytes.length * 8;
    const hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    for (let i = 0; i < bytes.length; i++) {
      words[i >> 2] |= bytes[i] << ((3 - (i % 4)) * 8);
    }
    words[bytes.length >> 2] |= 0x80 << ((3 - (bytes.length % 4)) * 8);
    words[(((bytes.length + 8) >> 6) << 4) + 15] = bitLen;
    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16);
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15] || 0;
        const w2 = w[i - 2] || 0;
        if (i >= 16) {
          w[i] = ((w[i - 16] || 0)
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + (w[i - 7] || 0)
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0;
        }
        const a = hash[0], e = hash[4];
        const temp1 = (hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[i] + (w[i] | 0)) | 0;
        const temp2 = ((rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]))) | 0;
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
      try {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
      } catch {
        // Fallback below
      }
    }
    return sha256Fallback(str);
  }

  function xorBase64Decode(b64, key) {
    if (!b64 || !key) return "";
    const bin = atob(b64);
    const keyBytes = new TextEncoder().encode(key);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i) ^ keyBytes[i % keyBytes.length];
    }
    return new TextDecoder("utf-8").decode(out);
  }

  function renderRedirectCard(container, title, subtitle, nodeKey, label, episode = "ep02") {
    const url = getYoutubeUrl(nodeKey, episode);
    container.classList.remove("hidden");
    if (url) {
      let sec = 3;
      container.innerHTML = `
        <div class="eyebrow" style="color:#3ad29f">ACCESS GRANTED // REDIRECTING</div>
        <div style="font-weight:700;font-size:15px;margin-bottom:6px">${title}</div>
        <div style="font-size:13px;color:var(--muted);margin-bottom:12px" id="redir-msg">${subtitle} (<span id="redir-sec">${sec}</span>초 후 자동 이동)</div>
        <a class="btn btn-ok" href="${url}">${label} ▶</a>
      `;
      const timer = setInterval(() => {
        sec -= 1;
        const el = document.getElementById("redir-sec");
        if (el) el.textContent = String(Math.max(0, sec));
        if (sec <= 0) {
          clearInterval(timer);
          window.location.href = url;
        }
      }, 1000);
    } else {
      container.innerHTML = `
        <div class="eyebrow" style="color:#3ad29f">ACCESS GRANTED // PREVIEW MODE</div>
        <div style="font-weight:700;font-size:15px;margin-bottom:6px">${title}</div>
        <div style="font-size:12.5px;color:var(--muted);line-height:1.55">
          ${subtitle}<br/>
          <em>※ 아직 <code>config.js</code>에 <code>${nodeKey}</code> 유튜브 Video ID가 연결되지 않았습니다. 업로드 후 ID를 입력하면 자동 이동됩니다.</em>
        </div>
      `;
    }
  }

  // =========================================================================
  // MODE 1: UV FLASHLIGHT SCANNER (?id=ep02_paper)
  // =========================================================================
  function renderUvScanner() {
    setTheme("horror");
    document.title = "EXIT LAB — UV 문서 스캐너 (EP.02)";
    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">EVIDENCE #01 // UV BLACKLIGHT SCANNER</p>
        <h1>젖은 노란 서류봉투 — 자외선 스캔</h1>
        <p class="subtitle">화면 위를 손가락(또는 마우스)으로 문질러 자외선 손전등을 비춰 보세요. 특수 잉크로 인쇄된 숨겨진 격리 수칙이 드러납니다.</p>

        <div class="uv-stage" id="uv-stage">
          <canvas id="uv-canvas"></canvas>
        </div>

        <div class="uv-meter-wrap">
          <div class="uv-meter-head">
            <span>UV 잉크 해독률</span>
            <span id="uv-pct">0%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" id="uv-fill"></div>
          </div>
        </div>

        <div id="uv-clue-box" class="clue-box hidden">
          <div class="eyebrow" style="color:#d2a8ff">DECODED // 숨겨진 격리 수칙 확인 완료</div>
          <div>
            • <strong>격리 코드:</strong> <code>0404</code> (출입문 상단 점검 커버 키패드)<br/>
            • <strong>탈출 절차:</strong> 사각 마스터 키로 <strong>상단 밸브 잠금 → 비상 코크 조작</strong><br/>
            • <strong>경고:</strong> 밸브를 잠그지 않으면 0번 승강장 루프로 회귀함
          </div>
        </div>

        <div class="btn-row">
          <button type="button" class="btn" id="uv-reveal-btn">전체 스캔 표시</button>
          <button type="button" class="btn btn-primary" id="uv-back-btn">영상으로 돌아가기</button>
        </div>
      </section>
    `;

    const stage = document.getElementById("uv-stage");
    const canvas = document.getElementById("uv-canvas");
    const ctx = canvas.getContext("2d");
    const pctEl = document.getElementById("uv-pct");
    const fillEl = document.getElementById("uv-fill");
    const clueBox = document.getElementById("uv-clue-box");

    const W = 720;
    const H = 900;
    canvas.width = W;
    canvas.height = H;

    // Pre-render base damp paper layer
    const paperCanvas = document.createElement("canvas");
    paperCanvas.width = W;
    paperCanvas.height = H;
    const pctx = paperCanvas.getContext("2d");
    const grad = pctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#cbc0a8");
    grad.addColorStop(0.5, "#beb197");
    grad.addColorStop(1, "#a7987e");
    pctx.fillStyle = grad;
    pctx.fillRect(0, 0, W, H);

    // Paper stain & grain
    for (let i = 0; i < 40; i++) {
      pctx.fillStyle = `rgba(54, 42, 30, ${0.03 + (i % 5) * 0.01})`;
      pctx.beginPath();
      pctx.arc((i * 97) % W, (i * 151) % H, 28 + (i % 6) * 24, 0, Math.PI * 2);
      pctx.fill();
    }
    pctx.strokeStyle = "rgba(42, 34, 26, 0.25)";
    pctx.lineWidth = 4;
    pctx.strokeRect(38, 38, W - 76, H - 76);

    pctx.fillStyle = "rgba(38, 32, 28, 0.72)";
    pctx.font = "700 26px Consolas, monospace";
    pctx.fillText("EXIT LAB // CLASSIFIED REPORT", 72, 108);
    pctx.font = "500 20px Malgun Gothic, sans-serif";
    pctx.fillStyle = "rgba(48, 40, 34, 0.55)";
    pctx.fillText("문서 번호: 404-SUBWAY-02 (특수 UV 감광 용지)", 72, 148);
    pctx.fillText("육안으로는 백지처럼 보입니다. 자외선 광원을 비추십시오.", 72, 184);

    // Pre-render hidden UV glowing text layer
    const uvCanvas = document.createElement("canvas");
    uvCanvas.width = W;
    uvCanvas.height = H;
    const uctx = uvCanvas.getContext("2d");
    uctx.fillStyle = "#180b2e";
    uctx.fillRect(0, 0, W, H);
    uctx.strokeStyle = "rgba(182, 128, 255, 0.55)";
    uctx.lineWidth = 3;
    uctx.strokeRect(48, 230, W - 96, 570);

    uctx.shadowColor = "#c882ff";
    uctx.shadowBlur = 18;
    uctx.fillStyle = "#efe0ff";
    uctx.font = "800 32px Consolas, monospace";
    uctx.fillText("[ UV SECRET PROTOCOL ]", 86, 298);

    uctx.font = "800 56px Consolas, monospace";
    uctx.fillStyle = "#fff";
    uctx.fillText("격리 코드 : 0404", 86, 396);

    uctx.font = "700 30px Malgun Gothic, sans-serif";
    uctx.fillStyle = "#e7d2ff";
    uctx.fillText("1. 상단 점검 커버 키패드 해제", 86, 488);
    uctx.fillText("2. 사각 마스터 키로 상단 밸브 잠금", 86, 548);
    uctx.fillText("3. 붉은 신호등 3회 점멸 직후", 86, 608);
    uctx.fillText("   의자 하단 비상 코크 레버 조작", 86, 658);

    uctx.font = "600 24px Malgun Gothic, sans-serif";
    uctx.fillStyle = "#ff96b0";
    uctx.fillText("※ 밸브 미잠금 시 0번 승강장 루프 회귀", 86, 742);

    // Track visited hotspots across the hidden text area
    const targets = [
      { x: 240, y: 380, hit: false },
      { x: 480, y: 380, hit: false },
      { x: 260, y: 520, hit: false },
      { x: 480, y: 520, hit: false },
      { x: 280, y: 630, hit: false },
      { x: 460, y: 730, hit: false },
    ];
    let pointer = null;
    let revealedAll = false;
    let playedDone = false;

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(paperCanvas, 0, 0);

      if (revealedAll) {
        ctx.save();
        ctx.globalAlpha = 0.94;
        ctx.drawImage(uvCanvas, 0, 0);
        ctx.restore();
      } else if (pointer) {
        const rad = 165;
        ctx.save();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, rad, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(uvCanvas, 0, 0);
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, rad * 0.25, pointer.x, pointer.y, rad);
        halo.addColorStop(0, "rgba(180, 120, 255, 0.12)");
        halo.addColorStop(0.75, "rgba(96, 36, 210, 0.28)");
        halo.addColorStop(1, "rgba(12, 8, 20, 0.85)");
        ctx.fillStyle = halo;
        ctx.fillRect(pointer.x - rad, pointer.y - rad, rad * 2, rad * 2);
        ctx.restore();

        // Subtle UV ring outline
        ctx.strokeStyle = "rgba(196, 146, 255, 0.6)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Initial subtle hint badge
        ctx.fillStyle = "rgba(14, 10, 22, 0.72)";
        ctx.fillRect(W * 0.14, H * 0.45, W * 0.72, 92);
        ctx.strokeStyle = "rgba(182, 128, 255, 0.75)";
        ctx.lineWidth = 2;
        ctx.strokeRect(W * 0.14, H * 0.45, W * 0.72, 92);
        ctx.fillStyle = "#efe0ff";
        ctx.font = "700 28px Malgun Gothic, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("여기를 문질러 UV 손전등 켜기", W / 2, H * 0.45 + 56);
        ctx.textAlign = "left";
      }
    }

    function updateProgress(x, y) {
      let hitCount = 0;
      for (const t of targets) {
        if (!t.hit && Math.hypot(t.x - x, t.y - y) < 145) {
          t.hit = true;
          playTone(540 + hitCount * 60, 0.05, "sine", 0.06);
        }
        if (t.hit) hitCount++;
      }
      const pct = revealedAll ? 100 : Math.round((hitCount / targets.length) * 100);
      pctEl.textContent = `${pct}%`;
      fillEl.style.width = `${pct}%`;
      if (pct >= 80) {
        clueBox.classList.remove("hidden");
        if (!playedDone) {
          playedDone = true;
          playTone(660, 0.12, "triangle", 0.1);
          setTimeout(() => playTone(880, 0.18, "triangle", 0.1), 110);
        }
      }
    }

    function handleMove(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      const x = ((clientX - r.left) / r.width) * W;
      const y = ((clientY - r.top) / r.height) * H;
      pointer = { x, y };
      updateProgress(x, y);
      drawFrame();
    }

    stage.addEventListener("pointerdown", (e) => {
      stage.setPointerCapture(e.pointerId);
      handleMove(e.clientX, e.clientY);
    });
    stage.addEventListener("pointermove", (e) => {
      if (e.buttons > 0 || e.pointerType === "mouse") {
        handleMove(e.clientX, e.clientY);
      }
    });

    document.getElementById("uv-reveal-btn").addEventListener("click", () => {
      revealedAll = !revealedAll;
      updateProgress(W / 2, H / 2);
      drawFrame();
    });
    document.getElementById("uv-back-btn").addEventListener("click", () => {
      if (window.history.length > 1) window.history.back();
      else alert("유튜브 영상 탭으로 돌아가 다음 선택지 카드를 클릭하세요!");
    });

    drawFrame();
  }

  // =========================================================================
  // MODE 2: 4-DIGIT SECURITY KEYPAD (?id=ep02_panel)
  // =========================================================================
  function renderNumpad() {
    setTheme("horror");
    document.title = "EXIT LAB — 상단 점검 커버 키패드 (EP.02)";
    const puzzle = CFG.puzzles.ep02_panel;

    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">LOCK PANEL // CAR 404 OVERHEAD ACCESS</p>
        <h1>상단 점검 커버 보안 잠금장치</h1>
        <p class="subtitle">노란 서류봉투 UV 스캔에서 확인한 <strong>4자리 격리 코드</strong>를 입력하세요. 해제 즉시 사각 마스터 키 보관함이 열립니다.</p>

        <div class="led-display" id="led-display">_ _ _ _</div>
        <div class="status-banner" id="pad-status">ENTER 4-DIGIT ACCESS CODE</div>

        <div class="numpad-grid" id="numpad-grid">
          ${["1","2","3","4","5","6","7","8","9","CLR","0","ENT"].map((k) => {
            const cls = k === "ENT" ? "key-btn key-enter" : (k === "CLR" ? "key-btn key-fn" : "key-btn");
            return `<button type="button" class="${cls}" data-key="${k}">${k}</button>`;
          }).join("")}
        </div>

        <div id="pad-redirect" class="redirect-box hidden"></div>
      </section>
    `;

    let code = "";
    let unlocked = false;
    const led = document.getElementById("led-display");
    const status = document.getElementById("pad-status");
    const redirBox = document.getElementById("pad-redirect");

    function updateDisplay() {
      const chars = [0, 1, 2, 3].map((i) => code[i] || "_");
      led.textContent = chars.join(" ");
    }

    function submitCode() {
      if (unlocked) return;
      if (code === puzzle.answer) {
        unlocked = true;
        led.classList.add("unlocked");
        status.className = "status-banner ok";
        status.textContent = "ACCESS GRANTED — OVERHEAD COVER UNLOCKED";
        playTone(587, 0.1, "triangle", 0.14);
        setTimeout(() => playTone(880, 0.22, "triangle", 0.14), 100);
        renderRedirectCard(
          redirBox,
          "보안 코드 0404 해제 성공!",
          "상단 점검 커버가 열리며 사각 마스터 키가 드러납니다.",
          puzzle.targetNode,
          "열린 점검 커버 영상으로 이동"
        );
      } else {
        playTone(155, 0.22, "sawtooth", 0.13);
        led.classList.remove("shake");
        void led.offsetWidth;
        led.classList.add("shake");
        status.className = "status-banner err";
        status.textContent = "ACCESS DENIED — 잘못된 격리 코드입니다";
        code = "";
        setTimeout(updateDisplay, 420);
      }
    }

    document.getElementById("numpad-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-key]");
      if (!btn || unlocked) return;
      const k = btn.dataset.key;
      if (k === "CLR") {
        code = "";
        playTone(260, 0.05, "square", 0.07);
        status.className = "status-banner";
        status.textContent = "ENTER 4-DIGIT ACCESS CODE";
        updateDisplay();
      } else if (k === "ENT") {
        submitCode();
      } else if (code.length < 4) {
        code += k;
        playTone(420 + Number(k) * 32, 0.055, "square", 0.08);
        updateDisplay();
        if (code.length === 4) {
          setTimeout(submitCode, 180);
        }
      }
    });
  }

  // =========================================================================
  // MODE 3: RETRO-DOS RADIO FREQUENCY TUNER (?id=ep02_radio)
  // =========================================================================
  function renderRadioTuner() {
    setTheme("retro_dos");
    document.title = "EXIT LAB — 철도 무전기 주파수 동조 (EP.02)";
    const puzzle = CFG.puzzles.ep02_radio;

    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">CABIN TRANSCEIVER // DOS-RAIL v2.4</p>
        <h1>기관실 무전기 주파수 동조</h1>
        <p class="subtitle">비상 인터폰에서 역무원이 남긴 비상 주파수(MHz)를 정확히 맞추세요. 주파수가 일치하면 잡음이 걷히며 숨겨진 음성 기록이 재생됩니다.</p>

        <div class="dos-screen">
          <div class="freq-readout">
            <div><span class="freq-value" id="freq-val">96.0</span> <span style="font-size:16px">MHz</span></div>
            <div class="signal-badge" id="sig-badge">NOISE: 98%</div>
          </div>
          <canvas id="scope-canvas" width="520" height="120"></canvas>
        </div>

        <input type="range" id="freq-slider" class="tuner-slider" min="88.0" max="108.0" step="0.1" value="96.0" />

        <div class="fine-controls">
          <button type="button" class="fine-btn" data-delta="-1.0">-1.0</button>
          <button type="button" class="fine-btn" data-delta="-0.1">-0.1</button>
          <button type="button" class="fine-btn" data-delta="0.1">+0.1</button>
          <button type="button" class="fine-btn" data-delta="1.0">+1.0</button>
        </div>

        <button type="button" class="btn" id="audio-toggle-btn">🔊 무전기 잡음 사운드 켜기</button>

        <div class="radio-log" id="radio-log">
          &gt; SCANNING BAND 88.0 ~ 108.0 MHz...<br/>
          &gt; STATUS: HEAVY STATIC INTERFERENCE
        </div>

        <div id="radio-redirect" class="redirect-box hidden"></div>
      </section>
    `;

    const slider = document.getElementById("freq-slider");
    const freqVal = document.getElementById("freq-val");
    const sigBadge = document.getElementById("sig-badge");
    const radioLog = document.getElementById("radio-log");
    const redirBox = document.getElementById("radio-redirect");
    const scope = document.getElementById("scope-canvas");
    const sctx = scope.getContext("2d");

    let currentFreq = 96.0;
    let locked = false;
    let soundOn = false;
    let noiseNode = null;
    let noiseGain = null;
    let carrierOsc = null;
    let carrierGain = null;

    function setupRadioAudio() {
      const ctx = ensureAudio();
      if (!ctx || noiseNode) return;
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buf;
      noiseNode.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1400;

      noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.08;
      noiseNode.connect(bp).connect(noiseGain).connect(ctx.destination);
      noiseNode.start();

      carrierOsc = ctx.createOscillator();
      carrierOsc.type = "sine";
      carrierOsc.frequency.value = 528;
      carrierGain = ctx.createGain();
      carrierGain.gain.value = 0.0;
      carrierOsc.connect(carrierGain).connect(ctx.destination);
      carrierOsc.start();
    }

    function updateAudioMix(clarity) {
      if (!soundOn || !noiseGain || !carrierGain) return;
      noiseGain.gain.value = Math.max(0.005, (1 - clarity) * 0.09);
      carrierGain.gain.value = clarity > 0.7 ? (clarity - 0.7) * 0.14 : 0.0;
    }

    document.getElementById("audio-toggle-btn").addEventListener("click", (e) => {
      soundOn = !soundOn;
      if (soundOn) {
        setupRadioAudio();
        e.target.textContent = "🔇 무전기 사운드 끄기";
        updateFreq(currentFreq);
      } else {
        if (noiseGain) noiseGain.gain.value = 0;
        if (carrierGain) carrierGain.gain.value = 0;
        e.target.textContent = "🔊 무전기 잡음 사운드 켜기";
      }
    });

    function updateFreq(val) {
      currentFreq = Math.min(108.0, Math.max(88.0, Math.round(val * 10) / 10));
      slider.value = currentFreq.toFixed(1);
      freqVal.textContent = currentFreq.toFixed(1);

      const diff = Math.abs(currentFreq - puzzle.answerFreq);
      const clarity = Math.max(0, 1 - diff / 3.0);
      const noisePct = Math.round((1 - clarity) * 100);
      sigBadge.textContent = diff <= puzzle.tolerance ? "SIGNAL LOCKED" : `NOISE: ${noisePct}%`;
      updateAudioMix(clarity);

      if (diff <= puzzle.tolerance && !locked) {
        locked = true;
        playTone(784, 0.14, "sine", 0.12);
        setTimeout(() => playTone(1046, 0.24, "sine", 0.12), 130);
        radioLog.innerHTML = `
          &gt; <strong>[LOCKED: 104.4 MHz — EXIT LAB ENCRYPTED CHANNEL]</strong><br/>
          &gt; "피험자 #0404, 2단계 0번 승강장 통과 확인..."<br/>
          &gt; "숨겨진 음성 기록 채널로 연결합니다."
        `;
        renderRedirectCard(
          redirBox,
          "104.4 MHz 주파수 동조 성공!",
          "히든 엔딩(SECRET ENDING) 영상이 개방되었습니다.",
          puzzle.targetNode,
          "히든 엔딩 영상으로 직행"
        );
      } else if (!locked) {
        if (diff < 1.2) {
          radioLog.innerHTML = `&gt; WEAK VOICE DETECTED NEAR ${currentFreq.toFixed(1)} MHz...<br/>&gt; "...피험자 사공사... 조금만 더 맞추세요..."`;
        } else {
          radioLog.innerHTML = `&gt; TUNING ${currentFreq.toFixed(1)} MHz...<br/>&gt; STATUS: HEAVY STATIC INTERFERENCE`;
        }
      }
    }

    slider.addEventListener("input", (e) => updateFreq(parseFloat(e.target.value)));
    document.querySelectorAll(".fine-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        playTone(360, 0.03, "square", 0.05);
        updateFreq(currentFreq + parseFloat(btn.dataset.delta));
      });
    });

    // Oscilloscope animation loop
    let phase = 0;
    function drawScope() {
      const diff = Math.abs(currentFreq - puzzle.answerFreq);
      const clarity = Math.max(0, 1 - diff / 3.0);
      sctx.fillStyle = "#020603";
      sctx.fillRect(0, 0, scope.width, scope.height);
      sctx.strokeStyle = clarity > 0.9 ? "#7affaa" : "#37c96e";
      sctx.lineWidth = 2;
      sctx.beginPath();
      for (let x = 0; x < scope.width; x += 3) {
        const cleanWave = Math.sin(x * 0.055 + phase) * 30 * clarity;
        const staticNoise = (Math.random() - 0.5) * 62 * (1 - clarity * 0.92);
        const y = scope.height / 2 + cleanWave + staticNoise;
        if (x === 0) sctx.moveTo(x, y);
        else sctx.lineTo(x, y);
      }
      sctx.stroke();
      phase += 0.16;
      requestAnimationFrame(drawScope);
    }
    drawScope();
  }

  // =========================================================================
  // MODE 4: CLEARANCE CERTIFICATE BADGE (?id=ep02_clear&ending=true|secret)
  // =========================================================================
  function renderClearBadge() {
    setTheme("medical_lab");
    const isSecret = endingParam === "secret" || endingParam === "hidden";
    recordClearStamp("ep02", isSecret ? "hidden" : "true");
    const rankLabel = isSecret ? "HIDDEN ENDING // GRADE S+" : "TRUE ENDING // GRADE A";
    const rankShort = isSecret ? "HIDDEN CLEAR" : "TRUE CLEAR";
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const serial = `EXL-02-${isSecret ? "S1044" : "T0404"}-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
    const commentCode = `[EXIT LAB 공식 인증] ${CFG.subjectId} | ${CFG.episodeCode} 0번 승강장 | ${rankShort} ✓ (${serial})`;

    document.title = `EXIT LAB — 클리어 인증서 (${rankShort})`;
    app.innerHTML = `
      <section class="card">
        <div class="cert-card ${isSecret ? "secret" : ""}">
          <div class="cert-stamp">${rankLabel}</div>
          <p class="eyebrow">EXIT LAB CONTAINMENT CLEARANCE</p>
          <h1>2단계 폐쇄 공간 시뮬레이션 통과 인증서</h1>
          <p class="subtitle">축하합니다! 막차 이후의 0번 승강장 이중 잠금 프로토콜을 해독하고 성공적으로 탈출했습니다.</p>

          <div class="cert-grid">
            <div class="cert-cell">
              <span class="cert-label">SUBJECT ID</span>
              <span class="cert-val">${CFG.subjectId}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">CLEARANCE RANK</span>
              <span class="cert-val">${rankShort}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">TIMESTAMP</span>
              <span class="cert-val">${dateStr}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">SERIAL CODE</span>
              <span class="cert-val">${serial}</span>
            </div>
          </div>

          <div class="copy-code-box" id="copy-code-box">${commentCode}</div>

          <button type="button" class="btn btn-primary" id="copy-code-btn">📋 유튜브 댓글용 인증 코드 복사</button>
          <div class="btn-row">
            <button type="button" class="btn" id="dl-card-btn">🖼 인증서 이미지 저장</button>
            <a class="btn" href="${CFG.channelUrl}" target="_blank" rel="noopener">▶ EXIT LAB 채널 가기</a>
          </div>
        </div>
        ${buildStampArchiveHtml("ep02")}
      </section>
    `;

    document.getElementById("copy-code-btn").addEventListener("click", async (e) => {
      trackEvent("report_copied", { episode: "ep02", source: isSecret ? "cert_hidden" : "cert_true" });
      try {
        await navigator.clipboard.writeText(commentCode);
        playTone(720, 0.1, "sine", 0.1);
        e.target.textContent = "✅ 복사 완료! 유튜브 댓글에 붙여넣으세요";
      } catch {
        prompt("아래 인증 코드를 복사해 유튜브 댓글에 붙여넣으세요:", commentCode);
      }
    });

    document.getElementById("dl-card-btn").addEventListener("click", () => {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      const g = c.getContext("2d");
      g.fillStyle = isSecret ? "#110f0a" : "#071017";
      g.fillRect(0, 0, c.width, c.height);

      const accent = isSecret ? "#f6c453" : "#4dd4cc";
      g.strokeStyle = accent;
      g.lineWidth = 8;
      g.strokeRect(48, 48, c.width - 96, c.height - 96);

      g.fillStyle = accent;
      g.font = "800 34px Consolas, monospace";
      g.fillText("EXIT LAB // CONTAINMENT CLEARANCE", 104, 150);

      g.fillStyle = "#ffffff";
      g.font = "800 62px Malgun Gothic, sans-serif";
      g.fillText("EP.02 0번 승강장", 104, 260);
      g.fillText(isSecret ? "히든 엔딩 해금 인증" : "트루 엔딩 탈출 인증", 104, 340);

      g.fillStyle = accent;
      g.font = "800 44px Consolas, monospace";
      g.fillText(rankLabel, 104, 440);

      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(104, 510, 872, 420);
      g.fillStyle = "#c9dce4";
      g.font = "600 34px Consolas, monospace";
      g.fillText(`SUBJECT : ${CFG.subjectId}`, 144, 600);
      g.fillText(`RANK    : ${rankShort}`, 144, 680);
      g.fillText(`DATE    : ${dateStr}`, 144, 760);
      g.fillText(`SERIAL  : ${serial}`, 144, 840);

      g.fillStyle = "#8aa3b2";
      g.font = "500 28px Malgun Gothic, sans-serif";
      g.fillText("YouTube: EXIT LAB (@exitlab_kr)", 104, 1210);

      const a = document.createElement("a");
      a.download = `EXITLAB_EP02_${rankShort.replace(" ", "_")}.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }

  // =========================================================================
  // EP.03 MODE A: ELEVATOR FREQUENCY TUNER (?id=ep03_tuner)
  // =========================================================================
  function renderElevatorTuner() {
    const puzzle = CFG.puzzles.ep03_tuner;
    setTheme(puzzle.theme || "elevator_terminal");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.03 멈춰버린 13층의 엘리베이터");
    document.title = "EXIT LAB — 13F 승강기 주파수 튜너 (EP.03)";

    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">ELEVATOR INTERCOM // TELEMETRY TUNER v3.1</p>
        <h1>비상 인터폰 주파수 튜너</h1>
        <p class="subtitle">관제 백업 안내에서 수신한 <strong>비상 주파수(MHz)</strong>를 정확히 맞추면 암호화된 <strong>4자리 오버라이드 코드</strong>가 복호화됩니다.</p>

        <div class="elev-floor-bar">
          <div class="elev-floor-led" id="tuner-floor-led">B4 ↔ 13F</div>
          <div class="elev-floor-meta">
            STATUS: HALTED<br/>
            BAND: ${puzzle.minFreq.toFixed(1)} ~ ${puzzle.maxFreq.toFixed(1)} MHz
          </div>
        </div>

        <div class="dos-screen">
          <div class="freq-readout">
            <div><span class="freq-value" id="e3-freq-val">${puzzle.startFreq.toFixed(1)}</span> <span style="font-size:16px">MHz</span></div>
            <div class="signal-badge" id="e3-sig-badge">NOISE: 96%</div>
          </div>
          <canvas id="scope-canvas" width="520" height="120"></canvas>
        </div>

        <input type="range" id="e3-freq-slider" class="tuner-slider" min="${puzzle.minFreq}" max="${puzzle.maxFreq}" step="0.1" value="${puzzle.startFreq}" />

        <div class="fine-controls">
          <button type="button" class="fine-btn" data-delta="-1.0">-1.0</button>
          <button type="button" class="fine-btn" data-delta="-0.1">-0.1</button>
          <button type="button" class="fine-btn" data-delta="0.1">+0.1</button>
          <button type="button" class="fine-btn" data-delta="1.0">+1.0</button>
        </div>

        <div class="btn-row" style="margin-bottom:10px">
          <button type="button" class="btn" id="e3-audio-btn">🔊 잡음 사운드 켜기</button>
          <button type="button" class="btn btn-primary" id="e3-decrypt-btn">🔓 신호 복호화 실행</button>
        </div>

        <div class="radio-log" id="e3-radio-log">
          &gt; SCANNING TOWER CONTROL BAND ${puzzle.minFreq.toFixed(1)} ~ ${puzzle.maxFreq.toFixed(1)} MHz...<br/>
          &gt; STATUS: CARRIER LOST // SHAFT INTERFERENCE
        </div>

        <div id="e3-decoded-box" class="redirect-box hidden">
          <div class="eyebrow" style="color:#2ce6d6">PACKET DECRYPTED // 4-DIGIT CODE DERIVED</div>
          <div style="font-weight:800;font-size:18px;font-family:var(--font-mono);margin-bottom:6px">
            OVERRIDE CODE: <span style="color:#2ce6d6;letter-spacing:0.18em">${puzzle.derivedCode}</span>
          </div>
          <div style="font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:12px">
            • <strong>지상 비상구 탈출 코드:</strong> <code>${puzzle.derivedCode}</code> (B4 + 13F 조합)<br/>
            • <strong>관리자 R층 접근 힌트:</strong> 현재 동조된 관제 주파수 숫자(소수점 제외)를 키패드에 직접 입력
          </div>
          <a class="btn btn-primary" href="?id=ep03_keypad">오버라이드 키패드로 코드 입력하기 ▶</a>
        </div>
      </section>
    `;

    const slider = document.getElementById("e3-freq-slider");
    const freqVal = document.getElementById("e3-freq-val");
    const sigBadge = document.getElementById("e3-sig-badge");
    const floorLed = document.getElementById("tuner-floor-led");
    const radioLog = document.getElementById("e3-radio-log");
    const decodedBox = document.getElementById("e3-decoded-box");
    const scope = document.getElementById("scope-canvas");
    const sctx = scope.getContext("2d");

    let currentFreq = puzzle.startFreq;
    let locked = false;
    let soundOn = false;
    let noiseNode = null;
    let noiseGain = null;
    let carrierOsc = null;
    let carrierGain = null;

    function setupAudio() {
      const ctx = ensureAudio();
      if (!ctx || noiseNode) return;
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buf;
      noiseNode.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1650;

      noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.07;
      noiseNode.connect(bp).connect(noiseGain).connect(ctx.destination);
      noiseNode.start();

      carrierOsc = ctx.createOscillator();
      carrierOsc.type = "sine";
      carrierOsc.frequency.value = 640;
      carrierGain = ctx.createGain();
      carrierGain.gain.value = 0.0;
      carrierOsc.connect(carrierGain).connect(ctx.destination);
      carrierOsc.start();
    }

    function updateMix(clarity) {
      if (!soundOn || !noiseGain || !carrierGain) return;
      noiseGain.gain.value = Math.max(0.004, (1 - clarity) * 0.08);
      carrierGain.gain.value = clarity > 0.72 ? (clarity - 0.72) * 0.14 : 0.0;
    }

    document.getElementById("e3-audio-btn").addEventListener("click", (e) => {
      soundOn = !soundOn;
      if (soundOn) {
        setupAudio();
        e.target.textContent = "🔇 잡음 사운드 끄기";
        updateFreq(currentFreq);
      } else {
        if (noiseGain) noiseGain.gain.value = 0;
        if (carrierGain) carrierGain.gain.value = 0;
        e.target.textContent = "🔊 잡음 사운드 켜기";
      }
    });

    function updateFreq(val) {
      currentFreq = Math.min(puzzle.maxFreq, Math.max(puzzle.minFreq, Math.round(val * 10) / 10));
      slider.value = currentFreq.toFixed(1);
      freqVal.textContent = currentFreq.toFixed(1);

      const diff = Math.abs(currentFreq - puzzle.answerFreq);
      const clarity = Math.max(0, 1 - diff / 3.2);
      const noisePct = Math.round((1 - clarity) * 100);
      sigBadge.textContent = diff <= puzzle.tolerance ? "SIGNAL LOCKED" : `NOISE: ${noisePct}%`;
      updateMix(clarity);

      if (!locked) {
        if (diff <= puzzle.tolerance) {
          floorLed.textContent = "CARRIER";
          floorLed.className = "elev-floor-led cyan";
          radioLog.innerHTML = `&gt; <strong>STRONG CARRIER DETECTED AT ${currentFreq.toFixed(1)} MHz</strong><br/>&gt; [신호 복호화 실행] 버튼을 눌러 암호화 패킷을 해독하세요.`;
        } else if (diff < 1.3) {
          floorLed.textContent = "B4 ↔ 13F";
          floorLed.className = "elev-floor-led";
          radioLog.innerHTML = `&gt; CARRIER DETECTED NEAR ${currentFreq.toFixed(1)} MHz...<br/>&gt; "...오버라이드 패킷 수신 중... 미세 조정이 필요합니다..."`;
        } else {
          floorLed.textContent = "B4 ↔ 13F";
          floorLed.className = "elev-floor-led";
          radioLog.innerHTML = `&gt; TUNING ${currentFreq.toFixed(1)} MHz...<br/>&gt; STATUS: HEAVY SHAFT STATIC`;
        }
      }
    }

    document.getElementById("e3-decrypt-btn").addEventListener("click", () => {
      const diff = Math.abs(currentFreq - puzzle.answerFreq);
      if (diff <= puzzle.tolerance) {
        locked = true;
        floorLed.textContent = "SYNC OK";
        floorLed.className = "elev-floor-led cyan";
        sigBadge.textContent = "DECRYPTED";
        playTone(698, 0.12, "sine", 0.12);
        setTimeout(() => playTone(1046, 0.22, "sine", 0.12), 120);
        radioLog.innerHTML = `
          &gt; <strong>[LOCKED: ${puzzle.answerFreq.toFixed(1)} MHz — EXIT LAB TOWER CONTROL]</strong><br/>
          &gt; DECRYPTED PAYLOAD: B4(04) + 13F(13) =&gt; <strong>${puzzle.derivedCode}</strong><br/>
          &gt; [ADMIN PROTOCOL] FLOOR R KEY = CARRIER FREQ (4 DIGITS, NO DECIMAL)
        `;
        decodedBox.classList.remove("hidden");
      } else {
        const clarity = Math.max(0, 1 - diff / 3.2);
        const noisePct = Math.round((1 - clarity) * 100);
        playTone(165, 0.2, "sawtooth", 0.12);
        radioLog.innerHTML = `&gt; <strong>DECRYPTION FAILED (${currentFreq.toFixed(1)} MHz)</strong><br/>&gt; NOISE TOO HIGH (${noisePct}%) — 영상 속 관제 주파수에 정확히 맞추세요.`;
      }
    });

    slider.addEventListener("input", (e) => updateFreq(parseFloat(e.target.value)));
    document.querySelectorAll(".fine-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        playTone(420, 0.03, "square", 0.05);
        updateFreq(currentFreq + parseFloat(btn.dataset.delta));
      });
    });

    let phase = 0;
    function drawScope() {
      const diff = Math.abs(currentFreq - puzzle.answerFreq);
      const clarity = Math.max(0, 1 - diff / 3.2);
      sctx.fillStyle = "#03090d";
      sctx.fillRect(0, 0, scope.width, scope.height);
      sctx.strokeStyle = clarity > 0.9 ? "#6dfcf0" : "#24b8ac";
      sctx.lineWidth = 2;
      sctx.beginPath();
      for (let x = 0; x < scope.width; x += 3) {
        const cleanWave = Math.sin(x * 0.06 + phase) * 30 * clarity;
        const staticNoise = (Math.random() - 0.5) * 60 * (1 - clarity * 0.92);
        const y = scope.height / 2 + cleanWave + staticNoise;
        if (x === 0) sctx.moveTo(x, y);
        else sctx.lineTo(x, y);
      }
      sctx.stroke();
      phase += 0.17;
      requestAnimationFrame(drawScope);
    }
    drawScope();
  }

  // =========================================================================
  // EP.03 MODE B: ELEVATOR OVERRIDE KEYPAD (?id=ep03_keypad — 0413 / 1309)
  // =========================================================================
  function renderElevatorKeypad() {
    const puzzle = CFG.puzzles.ep03_keypad;
    setTheme(puzzle.theme || "elevator_terminal");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.03 멈춰버린 13층의 엘리베이터");
    document.title = "EXIT LAB — 13F 엘리베이터 오버라이드 키패드 (EP.03)";

    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">MAINTENANCE OVERRIDE // TOWER CAR-13</p>
        <h1>13층 엘리베이터 오버라이드 키패드</h1>
        <p class="subtitle">유지보수 패널 디지털 입력창입니다. 주파수 튜너와 승강로 단서로 도출한 <strong>4자리 오버라이드 코드</strong>를 입력하세요.</p>

        <div class="elev-floor-bar">
          <div class="elev-floor-led" id="e3-floor-led">13F HALT</div>
          <div class="elev-floor-meta" id="e3-floor-meta">
            BRAKE: ENGAGED<br/>
            DUAL-BRANCH OVERRIDE READY
          </div>
        </div>

        <div class="led-display" id="e3-led-display">_ _ _ _</div>
        <div class="status-banner" id="e3-pad-status">ENTER 4-DIGIT OVERRIDE CODE</div>

        <div class="numpad-grid" id="e3-numpad-grid">
          ${["1","2","3","4","5","6","7","8","9","CLR","0","ENT"].map((k) => {
            const cls = k === "ENT" ? "key-btn key-enter" : (k === "CLR" ? "key-btn key-fn" : "key-btn");
            return `<button type="button" class="${cls}" data-key="${k}">${k}</button>`;
          }).join("")}
        </div>

        <div id="e3-pad-redirect" class="redirect-box hidden"></div>

        <div class="btn-row" style="margin-top:14px">
          <a class="btn" href="?id=ep03_tuner">📡 주파수 튜너 열기</a>
          <button type="button" class="btn" id="e3-pad-reset-btn">↺ 코드 다시 입력</button>
        </div>
      </section>
    `;

    let code = "";
    let unlocked = false;
    const led = document.getElementById("e3-led-display");
    const status = document.getElementById("e3-pad-status");
    const floorLed = document.getElementById("e3-floor-led");
    const floorMeta = document.getElementById("e3-floor-meta");
    const redirBox = document.getElementById("e3-pad-redirect");

    function updateDisplay() {
      const chars = [0, 1, 2, 3].map((i) => code[i] || "_");
      led.textContent = chars.join(" ");
    }

    function submitCode() {
      if (unlocked) return;
      const branch = puzzle.branches[code];
      if (branch) {
        unlocked = true;
        led.classList.add("unlocked");
        status.className = "status-banner ok";
        if (branch.ending === "hidden") {
          floorLed.textContent = "FLOOR R";
          floorLed.className = "elev-floor-led gold";
          floorMeta.innerHTML = "CLEARANCE: ADMIN<br/>TARGET: SERVER DECK R";
          status.textContent = "ADMIN OVERRIDE GRANTED — ASCENDING TO FLOOR R";
          playTone(659, 0.1, "triangle", 0.14);
          setTimeout(() => playTone(880, 0.12, "triangle", 0.14), 100);
          setTimeout(() => playTone(1174, 0.24, "triangle", 0.14), 220);
        } else {
          floorLed.textContent = "FLOOR G";
          floorLed.className = "elev-floor-led cyan";
          floorMeta.innerHTML = "BRAKE: RELEASED<br/>TARGET: EMERGENCY EXIT";
          status.textContent = "OVERRIDE GRANTED — EMERGENCY STAIRWELL UNLOCKED";
          playTone(587, 0.1, "triangle", 0.14);
          setTimeout(() => playTone(880, 0.22, "triangle", 0.14), 100);
        }
        renderRedirectCard(
          redirBox,
          branch.title,
          branch.subtitle,
          branch.targetNode,
          branch.buttonLabel,
          "ep03"
        );
      } else {
        playTone(150, 0.24, "sawtooth", 0.13);
        led.classList.remove("shake");
        void led.offsetWidth;
        led.classList.add("shake");
        status.className = "status-banner err";
        status.textContent = "ACCESS DENIED — 유효하지 않은 오버라이드 코드입니다";
        code = "";
        setTimeout(updateDisplay, 420);
      }
    }

    document.getElementById("e3-numpad-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-key]");
      if (!btn || unlocked) return;
      const k = btn.dataset.key;
      if (k === "CLR") {
        code = "";
        playTone(260, 0.05, "square", 0.07);
        status.className = "status-banner";
        status.textContent = "ENTER 4-DIGIT OVERRIDE CODE";
        updateDisplay();
      } else if (k === "ENT") {
        submitCode();
      } else if (code.length < 4) {
        code += k;
        playTone(440 + Number(k) * 30, 0.055, "square", 0.08);
        updateDisplay();
        if (code.length === 4) {
          setTimeout(submitCode, 180);
        }
      }
    });

    document.getElementById("e3-pad-reset-btn").addEventListener("click", () => {
      code = "";
      unlocked = false;
      led.classList.remove("unlocked");
      floorLed.textContent = "13F HALT";
      floorLed.className = "elev-floor-led";
      floorMeta.innerHTML = "BRAKE: ENGAGED<br/>DUAL-BRANCH OVERRIDE READY";
      status.className = "status-banner";
      status.textContent = "ENTER 4-DIGIT OVERRIDE CODE";
      redirBox.classList.add("hidden");
      updateDisplay();
    });
  }

  // =========================================================================
  // EP.03 MODE C: CLEARANCE CERTIFICATE (?id=ep03_clear&ending=true|hidden)
  // =========================================================================
  function renderEp03ClearBadge() {
    setTheme("elevator_terminal");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.03 멈춰버린 13층의 엘리베이터");
    const isHidden = endingParam === "secret" || endingParam === "hidden";
    recordClearStamp("ep03", isHidden ? "hidden" : "true");
    const rankLabel = isHidden ? "HIDDEN R-FLOOR // GRADE S+" : "TRUE ENDING // GRADE A";
    const rankShort = isHidden ? "HIDDEN R-FLOOR" : "TRUE CLEAR";
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const serial = `EXL-03-${isHidden ? "R1309" : "G0413"}-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
    const commentCode = `[EXIT LAB 공식 인증] ${CFG.subjectId} | EP.03 13층 엘리베이터 | ${rankShort} ✓ (${serial})`;

    document.title = `EXIT LAB — EP.03 클리어 인증서 (${rankShort})`;
    app.innerHTML = `
      <section class="card">
        <div class="cert-card ${isHidden ? "secret" : ""}">
          <div class="cert-stamp">${rankLabel}</div>
          <p class="eyebrow">EXIT LAB PHASE 03 CLEARANCE</p>
          <h1>3단계 13층 엘리베이터 통과 인증서</h1>
          <p class="subtitle">${
            isHidden
              ? "축하합니다! 주파수(130.9 MHz)와 관리자 코드(1309)를 완벽히 해독해 최상층 R층 관제 서버실에 진입했습니다."
              : "축하합니다! 4자리 오버라이드 코드(0413)를 해독해 지상 비상구 계단으로 성공적으로 탈출했습니다."
          }</p>

          <div class="cert-grid">
            <div class="cert-cell">
              <span class="cert-label">SUBJECT ID</span>
              <span class="cert-val">${CFG.subjectId}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">CLEARANCE RANK</span>
              <span class="cert-val">${rankShort}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">TIMESTAMP</span>
              <span class="cert-val">${dateStr}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">SERIAL CODE</span>
              <span class="cert-val">${serial}</span>
            </div>
          </div>

          <div class="copy-code-box">${commentCode}</div>

          <button type="button" class="btn btn-primary" id="e3-copy-code-btn">📋 유튜브 댓글용 인증 코드 복사</button>
          <div class="btn-row">
            <button type="button" class="btn" id="e3-dl-card-btn">🖼 인증서 이미지 저장</button>
            <a class="btn" href="${CFG.channelUrl}" target="_blank" rel="noopener">▶ EXIT LAB 채널 가기</a>
          </div>
        </div>
        ${buildStampArchiveHtml("ep03")}
      </section>
    `;

    document.getElementById("e3-copy-code-btn").addEventListener("click", async (e) => {
      trackEvent("report_copied", { episode: "ep03", source: isHidden ? "cert_hidden" : "cert_true" });
      try {
        await navigator.clipboard.writeText(commentCode);
        playTone(740, 0.1, "sine", 0.1);
        e.target.textContent = "✅ 복사 완료! 유튜브 댓글에 붙여넣으세요";
      } catch {
        prompt("아래 인증 코드를 복사해 유튜브 댓글에 붙여넣으세요:", commentCode);
      }
    });

    document.getElementById("e3-dl-card-btn").addEventListener("click", () => {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      const g = c.getContext("2d");
      g.fillStyle = isHidden ? "#110f0a" : "#050b10";
      g.fillRect(0, 0, c.width, c.height);

      const accent = isHidden ? "#f6c453" : "#2ce6d6";
      g.strokeStyle = accent;
      g.lineWidth = 8;
      g.strokeRect(48, 48, c.width - 96, c.height - 96);

      g.fillStyle = accent;
      g.font = "800 34px Consolas, monospace";
      g.fillText("EXIT LAB // PHASE 03 CLEARANCE", 104, 150);

      g.fillStyle = "#ffffff";
      g.font = "800 58px Malgun Gothic, sans-serif";
      g.fillText("EP.03 13층 엘리베이터", 104, 260);
      g.fillText(isHidden ? "관리자 R층 히든 엔딩 인증" : "지상 비상구 탈출 인증", 104, 340);

      g.fillStyle = accent;
      g.font = "800 42px Consolas, monospace";
      g.fillText(rankLabel, 104, 440);

      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(104, 510, 872, 420);
      g.fillStyle = "#d4ecee";
      g.font = "600 34px Consolas, monospace";
      g.fillText(`SUBJECT : ${CFG.subjectId}`, 144, 600);
      g.fillText(`RANK    : ${rankShort}`, 144, 680);
      g.fillText(`DATE    : ${dateStr}`, 144, 760);
      g.fillText(`SERIAL  : ${serial}`, 144, 840);

      g.fillStyle = "#86a8b2";
      g.font = "500 28px Malgun Gothic, sans-serif";
      g.fillText("YouTube: EXIT LAB (@exitlab_kr)", 104, 1210);

      const a = document.createElement("a");
      a.download = `EXITLAB_EP03_${rankShort.replace(/\s+/g, "_")}.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }

  // =========================================================================
  // EP.04 MODE A: GOSIWON 302 CASE NOTEBOOK (?id=ep04_notebook)
  // True Gatekeeping: N3_HIDDEN unlocked ONLY via 0404 verification in Tab 2
  // =========================================================================
  function renderEp04Notebook() {
    const puzzle = CFG.puzzles.ep04_notebook;
    setTheme(puzzle.theme || "gosiwon_notebook");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.04 고시원 302호: 벽 너머의 거짓말");
    document.title = "EXIT LAB — 302호 사건 현장 추리 수첩 (EP.04)";

    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">CASE FILE #04 // GOSIWON 302 FIELD NOTEBOOK</p>
        <h1>302호 사건 현장 추리 수첩</h1>
        <p class="subtitle">301호·303호·총무의 진술과 5가지 현장 증거를 대조해 <strong>거짓말쟁이와 결정적 모순 2건</strong>을 밝혀내세요. 검증을 통과하면 303호의 협조를 얻을 수 있습니다.</p>

        <div class="nb-tabs">
          <button type="button" class="nb-tab active" id="e4-tab-deduce">🔍 거짓말 대조 검증</button>
          <button type="button" class="nb-tab" id="e4-tab-hidden">🗂 히든 기록 조회</button>
        </div>

        <div id="e4-panel-deduce">
          <div class="nb-section-label">STEP 1. 거짓말쟁이 용의자 지목 (1명 선택)</div>
          <div class="suspect-grid" id="e4-suspect-grid">
            ${puzzle.suspects.map((s) => `
              <div class="suspect-card" data-suspect="${s.id}">
                <div class="suspect-head">
                  <span class="suspect-name">${s.name}</span>
                  <span class="suspect-place">${s.place}</span>
                </div>
                <div class="tag-row">
                  ${s.tags.map((t) => `<span class="time-tag">${t}</span>`).join("")}
                </div>
                <div class="suspect-quote">${s.quote}</div>
              </div>
            `).join("")}
          </div>

          <div class="nb-section-label">STEP 2. 결정적 모순 증거 선택 (정확히 2개 체크)</div>
          <div class="evidence-grid" id="e4-evidence-grid">
            ${puzzle.evidences.map((ev) => `
              <div class="evidence-card" data-ev="${ev.id}">
                <span class="ev-badge">${ev.id}</span>
                <div>
                  <div class="ev-title">${ev.title}</div>
                  <div class="ev-detail">${ev.detail}</div>
                </div>
              </div>
            `).join("")}
          </div>

          <button type="button" class="btn btn-primary" id="e4-verify-btn" style="margin-top:14px">🔍 거짓말 대조 확인</button>
          <div id="e4-deduce-feedback" class="nb-feedback hidden"></div>
        </div>

        <div id="e4-panel-hidden" class="hidden">
          <div class="nb-section-label">CONFIDENTIAL ARCHIVE // SECTOR G3</div>
          <p class="subtitle" style="margin-bottom:12px">302호 방 안에서 친구가 숨겨둔 <strong>4자리 비밀 번호</strong>를 찾으셨다면 아래에 입력하세요. 검증을 통과하면 유튜브 최종 화면에는 노출되지 않는 <strong>히든 엔딩 전용 경로</strong>가 개방됩니다.</p>

          <div class="led-display" id="e4-hid-led">_ _ _ _</div>
          <div class="status-banner" id="e4-hid-status">ENTER 4-DIGIT ARCHIVE CODE</div>

          <div class="numpad-grid" id="e4-hid-grid">
            ${["1","2","3","4","5","6","7","8","9","CLR","0","ENT"].map((k) => {
              const cls = k === "ENT" ? "key-btn key-enter" : (k === "CLR" ? "key-btn key-fn" : "key-btn");
              return `<button type="button" class="${cls}" data-key="${k}">${k}</button>`;
            }).join("")}
          </div>

          <div id="e4-hidden-result" class="nb-feedback ok hidden"></div>
        </div>
      </section>
    `;

    // Tab switching
    const tabDeduce = document.getElementById("e4-tab-deduce");
    const tabHidden = document.getElementById("e4-tab-hidden");
    const panelDeduce = document.getElementById("e4-panel-deduce");
    const panelHidden = document.getElementById("e4-panel-hidden");

    tabDeduce.addEventListener("click", () => {
      tabDeduce.classList.add("active");
      tabHidden.classList.remove("active");
      panelDeduce.classList.remove("hidden");
      panelHidden.classList.add("hidden");
    });
    tabHidden.addEventListener("click", () => {
      tabHidden.classList.add("active");
      tabDeduce.classList.remove("active");
      panelHidden.classList.remove("hidden");
      panelDeduce.classList.add("hidden");
    });

    // Tab 1: Deduction board state
    let selectedSuspect = null;
    const selectedEv = new Set();
    const feedback = document.getElementById("e4-deduce-feedback");

    document.getElementById("e4-suspect-grid").addEventListener("click", (e) => {
      const card = e.target.closest(".suspect-card");
      if (!card) return;
      playTone(460, 0.04, "sine", 0.06);
      selectedSuspect = card.dataset.suspect;
      document.querySelectorAll(".suspect-card").forEach((el) =>
        el.classList.toggle("selected", el.dataset.suspect === selectedSuspect)
      );
    });

    document.getElementById("e4-evidence-grid").addEventListener("click", (e) => {
      const card = e.target.closest(".evidence-card");
      if (!card) return;
      const id = card.dataset.ev;
      playTone(540, 0.04, "sine", 0.06);
      if (selectedEv.has(id)) {
        selectedEv.delete(id);
        card.classList.remove("checked");
      } else {
        if (selectedEv.size >= 2) {
          const oldest = selectedEv.values().next().value;
          selectedEv.delete(oldest);
          document.querySelector(`.evidence-card[data-ev='${oldest}']`)?.classList.remove("checked");
        }
        selectedEv.add(id);
        card.classList.add("checked");
      }
    });

    document.getElementById("e4-verify-btn").addEventListener("click", () => {
      feedback.classList.remove("hidden", "ok", "err");
      if (!selectedSuspect || selectedEv.size !== 2) {
        playTone(170, 0.18, "sawtooth", 0.1);
        feedback.classList.add("err");
        feedback.innerHTML = "<strong>선택 미완료:</strong> 거짓말쟁이 용의자 <strong>1명</strong>과 결정적 모순 증거 <strong>2개</strong>를 모두 선택한 뒤 확인을 눌러주세요.";
        return;
      }

      const pair = [...selectedEv].sort();
      const isPairValid = puzzle.validEvidencePairs.some(
        (vp) => vp[0] === pair[0] && vp[1] === pair[1]
      );

      if (selectedSuspect === "301") {
        playTone(170, 0.2, "sawtooth", 0.11);
        feedback.classList.add("err");
        feedback.innerHTML = "<strong>추리 재검토 (301호 결백):</strong> 세탁실 보드(<code>23:50</code>) + 표준 45분 코스(<code>00:35</code> 종료)와 갓 빤 축축한 빨래가 301호의 <code>00:40</code> 진술과 완벽히 일치합니다. <code>00:20</code> 쿵 소리 역시 침입 시각과 맞아떨어집니다.";
        return;
      }
      if (selectedSuspect === "303") {
        playTone(170, 0.2, "sawtooth", 0.11);
        feedback.classList.add("err");
        feedback.innerHTML = "<strong>추리 재검토 (303호 결백):</strong> 쓰레기통의 <code>00:12</code> 편의점 영수증과 신발장의 젖은 우산이 303호의 <code>00:15</code> 귀가를 입증합니다. <code>00:22</code> 발소리는 옥상으로 피신한 친구의 소리였습니다.";
        return;
      }

      if (selectedSuspect === puzzle.liarId && isPairValid) {
        playTone(659, 0.1, "triangle", 0.12);
        setTimeout(() => playTone(880, 0.2, "triangle", 0.12), 110);
        const trueUrl = getYoutubeUrl("N3_TRUE", "ep04");
        const introUrl = getYoutubeUrl("N0_INTRO", "ep04") || CFG.channelUrl;
        const shareReport = [
          "[EXIT LAB 사건 보고서 #04]",
          "고시원 302호: 벽 너머의 거짓말",
          "🔍 거짓말쟁이 검거 완료 (모순 2/2)",
          "🔓 탈출 코드 해독 성공 ████",
          `당신도 빠져나올 수 있을까? ▶ ${introUrl}`,
        ].join("\n");
        trackEvent("puzzle_solved", { episode: "ep04", mode: "deduce_true" });

        feedback.classList.add("ok");
        feedback.innerHTML = `
          <div class="eyebrow" style="color:#5bc496">CONTRADICTION VERIFIED // 303호 협조 해금</div>
          <div style="font-weight:800;font-size:15px;margin-bottom:6px">거짓말쟁이 검거 완료 — 303호가 문을 열고 협조합니다!</div>
          <div style="font-size:12.8px;line-height:1.6;margin-bottom:10px">
            <em>[303호]</em> "진짜 총무님이 거짓말을 한 거였군요...! 저번에 옥상 빨래 널러 갈 때 봤는데, 옥상 철문 공용 자물쇠 번호가 <strong style="color:#e2a857;font-family:var(--font-mono);font-size:15px">${puzzle.rooftopCode}</strong>이었어요! 어서 위로 올라가세요!"
          </div>
          <div class="wordle-box" id="e4-wordle-preview">${shareReport}</div>
          <div class="btn-row" style="margin-top:10px">
            <button type="button" class="btn" id="e4-copy-report-btn">📋 사건 보고서 복사</button>
            ${
              trueUrl
                ? `<a class="btn btn-ok" href="${trueUrl}">옥상 자물쇠 탈출 영상 ▶</a>`
                : `<span class="btn" style="opacity:0.75;cursor:default">유튜브 N2_GATE → [B] 선택</span>`
            }
          </div>
        `;
        document.getElementById("e4-copy-report-btn").addEventListener("click", async (ev) => {
          trackEvent("report_copied", { episode: "ep04", source: "notebook" });
          try {
            await navigator.clipboard.writeText(shareReport);
            playTone(740, 0.08, "sine", 0.09);
            ev.target.textContent = "✅ 보고서 복사 완료!";
          } catch {
            prompt("아래 스포일러 없는 사건 보고서를 복사하세요:", shareReport);
          }
        });
      } else {
        playTone(170, 0.2, "sawtooth", 0.11);
        feedback.classList.add("err");
        feedback.innerHTML = "<strong>용의자는 정확하지만 증거 조합이 부족합니다:</strong> 총무의 <code>00:00~00:30 총무실 체류</code> 및 <code>00:26 302호 자진 퇴실</code> 주장을 직접 깨뜨리는 <strong>신발장 302호 칸(E3), 총무실 CCTV(E4), 낚싯줄·예비열쇠(E5)</strong> 중 결정적 증거 2건을 골라 보세요.";
      }
    });

    // Tab 2: Hidden Gatekeeping Keypad (0404 -> Exclusive N3_HIDDEN URL)
    let hCode = "";
    const hLed = document.getElementById("e4-hid-led");
    const hStatus = document.getElementById("e4-hid-status");
    const hResult = document.getElementById("e4-hidden-result");

    function updateHLed() {
      hLed.textContent = [0, 1, 2, 3].map((i) => hCode[i] || "_").join(" ");
    }

    function submitHiddenCode() {
      if (hCode === puzzle.hiddenCode) {
        hLed.classList.add("unlocked");
        hStatus.className = "status-banner ok";
        hStatus.textContent = "ARCHIVE UNLOCKED — SECTOR G3 HIDDEN FILE";
        playTone(659, 0.1, "triangle", 0.13);
        setTimeout(() => playTone(880, 0.12, "triangle", 0.13), 100);
        setTimeout(() => playTone(1174, 0.22, "triangle", 0.13), 210);

        const hiddenUrl = getYoutubeUrl("N3_HIDDEN", "ep04");
        trackEvent("puzzle_solved", { episode: "ep04", mode: "hidden_gate" });
        hResult.classList.remove("hidden");
        hResult.innerHTML = `
          <div class="eyebrow" style="color:#e2a857">TRUE GATEKEEPING // HIDDEN ARCHIVE UNLOCKED</div>
          <div style="font-weight:800;font-size:15px;margin-bottom:6px">EXIT LAB — 생활 관찰 구역 G3 기밀 대장 확인!</div>
          <div style="font-size:12.5px;line-height:1.6;margin-bottom:10px">
            • 분류 코드: <code>SECTOR G3 / SUBJECT #0404</code><br/>
            • 연계 기록: <code>404호 객실 → 0번 승강장 → 13F R층 → 고시원 302호</code><br/>
            • 아래 버튼은 유튜브 최종 화면에 노출되지 않는 <strong>히든 엔딩 전용 비밀 링크</strong>입니다.
          </div>
          ${
            hiddenUrl
              ? `<a class="btn btn-primary" href="${hiddenUrl}">히든 엔딩 — 총무실 기밀 대장 영상으로 직행 ▶</a>`
              : `<div style="font-size:12px;color:var(--muted)"><em>※ EP.04 업로드 완료 후 <code>config.js</code>의 <code>ep04.youtubeIds.N3_HIDDEN</code>을 연결하면 히든 엔딩 비밀 영상 버튼이 즉시 활성화됩니다.</em></div>`
          }
        `;
      } else {
        playTone(155, 0.22, "sawtooth", 0.12);
        hLed.classList.remove("shake");
        void hLed.offsetWidth;
        hLed.classList.add("shake");
        hStatus.className = "status-banner err";
        hStatus.textContent = "ACCESS DENIED — 302호 책상 아래 숨겨진 번호를 확인하세요";
        hCode = "";
        setTimeout(updateHLed, 420);
      }
    }

    document.getElementById("e4-hid-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-key]");
      if (!btn) return;
      const k = btn.dataset.key;
      if (k === "CLR") {
        hCode = "";
        hLed.classList.remove("unlocked");
        hStatus.className = "status-banner";
        hStatus.textContent = "ENTER 4-DIGIT ARCHIVE CODE";
        playTone(260, 0.05, "square", 0.06);
        updateHLed();
      } else if (k === "ENT") {
        submitHiddenCode();
      } else if (hCode.length < 4) {
        hCode += k;
        playTone(430 + Number(k) * 28, 0.05, "square", 0.07);
        updateHLed();
      }
    });
  }

  // =========================================================================
  // EP.04 MODE B: CLEARANCE CERTIFICATE (?id=ep04_clear&ending=true|hidden)
  // =========================================================================
  function renderEp04ClearBadge() {
    setTheme("gosiwon_notebook");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.04 고시원 302호: 벽 너머의 거짓말");
    const isHidden = endingParam === "secret" || endingParam === "hidden";
    recordClearStamp("ep04", isHidden ? "hidden" : "true");
    const rankLabel = isHidden ? "HIDDEN SECTOR G3 // GRADE S+" : "TRUE ENDING // GRADE A";
    const rankShort = isHidden ? "HIDDEN G3" : "TRUE CLEAR";
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const serial = `EXL-04-${isHidden ? "HIDG3" : "TRUE4"}-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
    const introUrl = getYoutubeUrl("N0_INTRO", "ep04") || CFG.channelUrl;
    const shareReport = isHidden
      ? [
          "[EXIT LAB 사건 보고서 #04]",
          "고시원 302호: 벽 너머의 거짓말",
          "🗂 히든 엔딩 해금 완료 (GRADE S+)",
          `인증번호: ${serial}`,
          `당신도 진실을 찾을 수 있을까? ▶ ${introUrl}`,
        ].join("\n")
      : [
          "[EXIT LAB 사건 보고서 #04]",
          "고시원 302호: 벽 너머의 거짓말",
          "🔍 거짓말쟁이 검거 완료 (모순 2/2)",
          "🔓 탈출 코드 해독 성공 ████",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

    document.title = `EXIT LAB — EP.04 클리어 인증서 (${rankShort})`;
    app.innerHTML = `
      <section class="card">
        <div class="cert-card ${isHidden ? "secret" : ""}">
          <div class="cert-stamp">${rankLabel}</div>
          <p class="eyebrow">EXIT LAB PHASE 04 CLEARANCE</p>
          <h1>4단계 고시원 302호 사건 해결 인증서</h1>
          <p class="subtitle">${
            isHidden
              ? "축하합니다! 숨겨진 기록 번호를 해독해 생활 관찰 구역 G3의 진실에 도달했습니다."
              : "축하합니다! 3층 거짓 알리바이의 모순을 완벽히 간파하고 친구와 함께 옥상으로 탈출했습니다."
          }</p>

          <div class="cert-grid">
            <div class="cert-cell">
              <span class="cert-label">SUBJECT ID</span>
              <span class="cert-val">${CFG.subjectId}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">CLEARANCE RANK</span>
              <span class="cert-val">${rankShort}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">TIMESTAMP</span>
              <span class="cert-val">${dateStr}</span>
            </div>
            <div class="cert-cell">
              <span class="cert-label">SERIAL CODE</span>
              <span class="cert-val">${serial}</span>
            </div>
          </div>

          <div class="wordle-box">${shareReport}</div>

          <button type="button" class="btn btn-primary" id="e4-copy-cert-btn" style="margin-top:10px">📋 스포일러 없는 사건 보고서 복사</button>
          <div class="btn-row">
            <button type="button" class="btn" id="e4-dl-cert-btn">🖼 인증서 이미지 저장</button>
            <a class="btn" href="${CFG.channelUrl}" target="_blank" rel="noopener">▶ EXIT LAB 채널 가기</a>
          </div>
        </div>
        ${buildStampArchiveHtml("ep04")}
      </section>
    `;

    document.getElementById("e4-copy-cert-btn").addEventListener("click", async (e) => {
      trackEvent("report_copied", { episode: "ep04", source: isHidden ? "cert_hidden" : "cert_true" });
      try {
        await navigator.clipboard.writeText(shareReport);
        playTone(740, 0.1, "sine", 0.1);
        e.target.textContent = "✅ 복사 완료! 댓글이나 SNS에 공유해 보세요";
      } catch {
        prompt("아래 사건 보고서를 복사해 공유해 보세요:", shareReport);
      }
    });

    document.getElementById("e4-dl-cert-btn").addEventListener("click", () => {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      const g = c.getContext("2d");
      g.fillStyle = isHidden ? "#130f0a" : "#11100e";
      g.fillRect(0, 0, c.width, c.height);

      const accent = isHidden ? "#f6c453" : "#e2a857";
      g.strokeStyle = accent;
      g.lineWidth = 8;
      g.strokeRect(48, 48, c.width - 96, c.height - 96);

      g.fillStyle = accent;
      g.font = "800 34px Consolas, monospace";
      g.fillText("EXIT LAB // PHASE 04 CLEARANCE", 104, 150);

      g.fillStyle = "#f2eadc";
      g.font = "800 58px Malgun Gothic, sans-serif";
      g.fillText("EP.04 고시원 302호", 104, 260);
      g.fillText(isHidden ? "관찰 구역 G3 히든 인증" : "거짓 알리바이 해결 인증", 104, 340);

      g.fillStyle = accent;
      g.font = "800 42px Consolas, monospace";
      g.fillText(rankLabel, 104, 440);

      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(104, 510, 872, 420);
      g.fillStyle = "#efe5d2";
      g.font = "600 34px Consolas, monospace";
      g.fillText(`SUBJECT : ${CFG.subjectId}`, 144, 600);
      g.fillText(`RANK    : ${rankShort}`, 144, 680);
      g.fillText(`DATE    : ${dateStr}`, 144, 760);
      g.fillText(`SERIAL  : ${serial}`, 144, 840);

      g.fillStyle = "#aba08e";
      g.font = "500 28px Malgun Gothic, sans-serif";
      g.fillText("YouTube: EXIT LAB (@exitlab_kr)", 104, 1210);

      const a = document.createElement("a");
      a.download = `EXITLAB_EP04_${rankShort.replace(/\s+/g, "_")}.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }

  // =========================================================================
  // EP.05 MODE A: EUNHA VIDEO MS-DOS v2.4 (?id=ep05_dos)
  // =========================================================================
  function renderEp05Dos() {
    setTheme("videoshop_dos");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.05 은하비디오 DOS 관리 v2.4");
    const pz = CFG.puzzles.ep05_dos;
    const introUrl = getYoutubeUrl("N0_INTRO", "ep05") || CFG.channelUrl;
    const trueUrl = getYoutubeUrl("N3_TRUE", "ep05");

    const metaPill = document.getElementById("meta-pill");
    if (metaPill) metaPill.textContent = `SYS DATE: ${pz.systemDate}`;
    document.title = `EXIT LAB — ${pz.systemTitle}`;

    const logRowsHtml = pz.dailyLogs.map((row) => {
      const cls = row.level === "WARN" ? "warn" : row.level === "ERR" ? "err" : "";
      return `
        <div class="dos-log-row ${cls}">
          <span class="dos-time">${row.time}</span>
          <span class="dos-msg">${row.text}</span>
        </div>
      `;
    }).join("");

    const shelfRowsHtml = pz.shelfCategories.map((c) => `
      <tr>
        <td><strong>${c.code}</strong></td>
        <td>${c.genre}</td>
        <td>${c.range}</td>
        <td>${c.note}</td>
      </tr>
    `).join("");

    app.innerHTML = `
      <section class="card">
        <div class="dos-titlebar">
          <span>╔═ ${pz.systemTitle}</span>
          <span>[시스템 일자: ${pz.systemDate}]</span>
        </div>
        <p class="subtitle" style="margin-bottom:12px">
          AUTOEXEC.BAT 자동 실행 모드. 영상에서 확인한 단서로 손실된 마감 정산 전표를 복구하거나 숨겨진 회원 기록을 조회하세요.
        </p>

        <div class="dos-fkey-bar" role="tablist">
          <button type="button" class="dos-fkey active" data-tab="f1"><span class="fk-tag">[F1]</span>일일 로그</button>
          <button type="button" class="dos-fkey" data-tab="f2"><span class="fk-tag">[F2]</span>진열대 분류</button>
          <button type="button" class="dos-fkey" data-tab="f3"><span class="fk-tag">[F3]</span>정산 복구</button>
          <button type="button" class="dos-fkey" data-tab="f4"><span class="fk-tag">[F4]</span>회원 조회</button>
        </div>

        <!-- [F1] Daily Log (22:?? masked — zero spoiler) -->
        <div id="dos-panel-f1" class="dos-panel">
          <div class="dos-box">
            <div class="dos-box-title">C:\\EUNHA\\LOG\\19981114.LOG — 일일 영업 및 오류 기록</div>
            ${logRowsHtml}
          </div>
          <div class="dos-output">
            &gt;&gt; 안내: 손실된 마감 정산 번호를 복구하려면 카운터 CCTV 테이프에서 정상 보관 시점을 확인한 뒤 <strong>[F3] 정산 복구</strong> 메뉴를 실행하십시오.
          </div>
        </div>

        <!-- [F2] Shelf Categories -->
        <div id="dos-panel-f2" class="dos-panel hidden">
          <div class="dos-box">
            <div class="dos-box-title">C:\\EUNHA\\SHELF.DAT — VHS 진열대 코너 분류표</div>
            <table class="dos-table">
              <thead>
                <tr><th>코드</th><th>장르</th><th>케이스 번호</th><th>위치</th></tr>
              </thead>
              <tbody>${shelfRowsHtml}</tbody>
            </table>
          </div>
        </div>

        <!-- [F3] True Ending Settlement Recovery -->
        <div id="dos-panel-f3" class="dos-panel hidden">
          <div class="dos-box">
            <div class="dos-box-title">C:\\EUNHA\\RECOVER.EXE — 마감 정산 전표 복구</div>
            <div class="dos-field">
              <label for="dos-case-input">1) 테이프 케이스 번호 (예: A-101)</label>
              <input id="dos-case-input" class="dos-input" type="text" maxlength="8" autocomplete="off" placeholder="케이스 번호 입력" />
            </div>
            <div class="dos-field">
              <label for="dos-time-input">2) 물건이 남아 있던 정상 시점 시각 4자리 (예: 2100)</label>
              <input id="dos-time-input" class="dos-input" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="HHMM 4자리 입력" />
            </div>
            <button type="button" class="dos-btn dos-btn-accent" id="dos-f3-submit">[검증 실행 (ENTER)]</button>
            <div id="dos-f3-out" class="dos-output hidden"></div>
          </div>
        </div>

        <!-- [F4] Hidden Member Lookup (True Gatekeeping) -->
        <div id="dos-panel-f4" class="dos-panel hidden">
          <div class="dos-box">
            <div class="dos-box-title">C:\\EUNHA\\MEMBER.DBF — 회원번호 조회 (기밀 보관함)</div>
            <div class="dos-field">
              <label for="dos-member-input">회원번호 4자리 (카운터 아래 종이 회원 카드함 확인)</label>
              <input id="dos-member-input" class="dos-input" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="회원번호 4자리" />
            </div>
            <button type="button" class="dos-btn dos-btn-accent" id="dos-f4-submit">[조회 실행 (ENTER)]</button>
            <div id="dos-f4-out" class="dos-output hidden"></div>
          </div>
        </div>
      </section>
    `;

    const tabBtns = [...document.querySelectorAll(".dos-fkey")];
    const panels = {
      f1: document.getElementById("dos-panel-f1"),
      f2: document.getElementById("dos-panel-f2"),
      f3: document.getElementById("dos-panel-f3"),
      f4: document.getElementById("dos-panel-f4"),
    };

    function activateTab(tabKey) {
      playTone(880, 0.045, "square", 0.06);
      tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabKey));
      Object.entries(panels).forEach(([k, el]) => el.classList.toggle("hidden", k !== tabKey));
    }

    tabBtns.forEach((btn) => btn.addEventListener("click", () => activateTab(btn.dataset.tab)));

    window.addEventListener("keydown", (ev) => {
      if (ev.key === "F1") { ev.preventDefault(); activateTab("f1"); }
      else if (ev.key === "F2") { ev.preventDefault(); activateTab("f2"); }
      else if (ev.key === "F3") { ev.preventDefault(); activateTab("f3"); }
      else if (ev.key === "F4") { ev.preventDefault(); activateTab("f4"); }
    });

    // [F3] True Recovery Verification (SHA-256 + XOR decode — zero plaintext secrets)
    const caseInp = document.getElementById("dos-case-input");
    const timeInp = document.getElementById("dos-time-input");
    const f3Out = document.getElementById("dos-f3-out");

    async function verifyF3() {
      const normCase = (caseInp.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const normTime = (timeInp.value || "").replace(/[^0-9]/g, "");
      f3Out.classList.remove("hidden");

      if (!normCase || normTime.length !== 4) {
        playTone(200, 0.16, "sawtooth", 0.09);
        f3Out.className = "dos-output err";
        f3Out.textContent = ">> ERROR: 테이프 케이스 번호와 시각 4자리(HHMM)를 모두 입력하십시오.";
        return;
      }

      const comboKey = `${normCase}|${normTime}`;
      const digest = await sha256Hex(comboKey);
      if (digest === pz.trueComboSha256) {
        const settlementCode = xorBase64Decode(pz.encryptedTrueCode, comboKey);
        recordClearStamp("ep05", "true");
        trackEvent("puzzle_solved", { episode: "ep05", puzzle: "ep05_dos_true" });
        playTone(880, 0.08, "square", 0.08);
        setTimeout(() => playTone(1174, 0.14, "square", 0.09), 90);

        const now = new Date();
        const serial = `EXL-05-TRUE-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const wordleText = [
          "[EXIT LAB 사건 보고서 #05]",
          "1998년과 오늘이 겹치는 비디오 대여점",
          "📼 Tape Loop 공명 시점 해독 완료",
          "🔓 DOS 마감 정산 전표 복구 성공 ████",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

        f3Out.className = "dos-output ok";
        f3Out.innerHTML = `
          <div>&gt;&gt; 1998-11-14 ${normTime.slice(0, 2)}:${normTime.slice(2)} ${normCase.slice(0, 1)}-${normCase.slice(1)} 동기화 확인 — 마감 정산 전표 복구 완료!</div>
          <div style="margin-top:6px">창고 뒤편 비상문 4자리 다이얼 자물쇠 번호:</div>
          <div class="dos-code-big">${settlementCode}</div>
          <div class="wordle-box" style="margin-bottom:10px">${wordleText}</div>
          <button type="button" class="dos-btn" id="dos-copy-true-btn" style="margin-bottom:8px">📋 스포일러 없는 사건 보고서 복사</button>
          ${
            trueUrl
              ? `<a class="dos-btn dos-btn-accent" style="display:block;text-align:center;text-decoration:none" href="${trueUrl}">창고 비상문 자물쇠 돌리기 (트루 엔딩) ▶</a>`
              : `<div style="font-size:11.5px;color:#b8d8ff"><em>※ EP.05 영상 업로드 후 <code>config.js</code>의 <code>ep05.youtubeIds.N3_TRUE</code>를 연결하면 트루 엔딩 직행 버튼이 활성화됩니다.</em></div>`
          }
        `;
        document.getElementById("dos-copy-true-btn").addEventListener("click", async (e) => {
          trackEvent("report_copied", { episode: "ep05", source: "dos_true" });
          try {
            await navigator.clipboard.writeText(wordleText);
            playTone(1046, 0.09, "square", 0.07);
            e.target.textContent = "✅ 복사 완료! 유튜브 댓글에 붙여넣기 하세요";
          } catch {
            prompt("아래 사건 보고서를 복사해 공유해 보세요:", wordleText);
          }
        });
      } else {
        playTone(165, 0.22, "sawtooth", 0.11);
        f3Out.className = "dos-output err";
        f3Out.textContent = ">> ACCESS DENIED: 일치하는 1998-11-14 전표가 없습니다. 반쯤 튀어나온 진열대 케이스 번호와 카운터 CCTV 정상 시점을 다시 확인하십시오.";
      }
    }

    document.getElementById("dos-f3-submit").addEventListener("click", verifyF3);
    [caseInp, timeInp].forEach((el) => el.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyF3(); }));

    // [F4] Hidden Member Lookup (SHA-256 + XOR/Base64 True Gatekeeping)
    const memInp = document.getElementById("dos-member-input");
    const f4Out = document.getElementById("dos-f4-out");

    async function verifyF4() {
      const code = (memInp.value || "").replace(/[^0-9]/g, "");
      f4Out.classList.remove("hidden");

      if (code.length !== 4) {
        playTone(200, 0.16, "sawtooth", 0.09);
        f4Out.className = "dos-output err";
        f4Out.textContent = ">> ERROR: 회원번호 4자리를 입력하십시오.";
        return;
      }

      const digest = await sha256Hex(code);
      if (digest === pz.hiddenCodeSha256) {
        const memo = xorBase64Decode(pz.encryptedHiddenMemo, code);
        const hiddenVid = pz.encryptedHiddenId ? xorBase64Decode(pz.encryptedHiddenId, code).trim() : "";
        const hiddenUrl = hiddenVid ? `https://youtu.be/${hiddenVid}` : null;

        recordClearStamp("ep05", "hidden");
        trackEvent("puzzle_solved", { episode: "ep05", puzzle: "ep05_dos_hidden" });
        playTone(784, 0.09, "square", 0.08);
        setTimeout(() => playTone(1046, 0.12, "square", 0.09), 90);
        setTimeout(() => playTone(1318, 0.16, "square", 0.09), 190);

        const now = new Date();
        const serial = `EXL-05-V98-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const hiddenReport = [
          "[EXIT LAB 사건 보고서 #05]",
          "1998년과 오늘이 겹치는 비디오 대여점",
          "📼 히든 아카이브 해독 완료 (GRADE S+)",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

        f4Out.className = "dos-output ok";
        f4Out.innerHTML = `
          <div style="margin:2px 0 10px;padding:9px;border:1px dashed #55ff55;background:#000022;color:#ffff55;font-weight:700">${memo}</div>
          <div class="wordle-box" style="margin-bottom:10px">${hiddenReport}</div>
          <button type="button" class="dos-btn" id="dos-copy-hid-btn" style="margin-bottom:8px">📋 GRADE S+ 사건 보고서 복사</button>
          ${
            hiddenUrl
              ? `<a class="dos-btn dos-btn-accent" style="display:block;text-align:center;text-decoration:none" href="${hiddenUrl}">검은 무라벨 테이프 재생 (히든 엔딩 직행) ▶</a>`
              : `<div style="font-size:11.5px;color:#b8d8ff"><em>※ EP.05 업로드 완료 후 <code>config.js</code>의 <code>encryptedHiddenId</code>(XOR+Base64)를 반영하면 히든 엔딩 비밀 링크가 전용 개방됩니다.</em></div>`
          }
        `;
        document.getElementById("dos-copy-hid-btn").addEventListener("click", async (e) => {
          trackEvent("report_copied", { episode: "ep05", source: "dos_hidden" });
          try {
            await navigator.clipboard.writeText(hiddenReport);
            playTone(1174, 0.09, "square", 0.07);
            e.target.textContent = "✅ 복사 완료! GRADE S+ 기록을 공유해 보세요";
          } catch {
            prompt("아래 사건 보고서를 복사해 공유해 보세요:", hiddenReport);
          }
        });
      } else {
        playTone(155, 0.22, "sawtooth", 0.11);
        f4Out.className = "dos-output err";
        f4Out.textContent = ">> RECORD NOT FOUND: 등록되지 않은 회원번호입니다. 카운터 아래 서랍의 종이 회원 카드함 맨 뒤를 확인하십시오.";
      }
    }

    document.getElementById("dos-f4-submit").addEventListener("click", verifyF4);
    memInp.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyF4(); });
  }

  // =========================================================================
  // EP.05 MODE B: CLEARANCE CERTIFICATE (?id=ep05_clear&ending=true|hidden)
  // =========================================================================
  function renderEp05ClearBadge() {
    setTheme("videoshop_dos");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.05 1998년과 오늘이 겹치는 비디오 대여점");
    const isHidden = endingParam === "secret" || endingParam === "hidden";
    recordClearStamp("ep05", isHidden ? "hidden" : "true");
    const rankLabel = isHidden ? "ARCHIVE V-98 // GRADE S+" : "TRUE ENDING // GRADE A";
    const rankShort = isHidden ? "ARCHIVE V-98" : "TRUE CLEAR";
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const serial = `EXL-05-${isHidden ? "V98" : "TRUE5"}-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
    const introUrl = getYoutubeUrl("N0_INTRO", "ep05") || CFG.channelUrl;
    const shareReport = isHidden
      ? [
          "[EXIT LAB 사건 보고서 #05]",
          "1998년과 오늘이 겹치는 비디오 대여점",
          "📼 ARCHIVE V-98 히든 해금 (GRADE S+)",
          `인증번호: ${serial}`,
          `당신도 1998년의 진실을 찾을 수 있을까? ▶ ${introUrl}`,
        ].join("\n")
      : [
          "[EXIT LAB 사건 보고서 #05]",
          "1998년과 오늘이 겹치는 비디오 대여점",
          "📼 Tape Loop 시간 교차 해독 완료",
          "🔓 창고 비상문 탈출 성공 ████",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

    document.title = `EXIT LAB — EP.05 클리어 인증서 (${rankShort})`;
    app.innerHTML = `
      <section class="card">
        <div class="dos-titlebar">
          <span>╔═ EXIT LAB PHASE 05 CLEARANCE</span>
          <span>[${rankShort}]</span>
        </div>
        <div class="dos-box">
          <div class="dos-box-title">${rankLabel}</div>
          <h1 style="font-size:19px;margin:4px 0 8px">5단계 은하비디오 사건 해결 인증서</h1>
          <p class="subtitle">${
            isHidden
              ? "축하합니다! 안전 교체 절차를 통과해 1998년 EXIT LAB 아날로그 백업 보관소 ARCHIVE V-98의 진실에 도달했습니다."
              : "축하합니다! 1998년과 오늘의 시간 교차를 완벽히 해독하고 새벽 뒷골목으로 탈출했습니다."
          }</p>
          <div class="cert-grid">
            <div class="cert-cell"><span class="cert-label">SUBJECT ID</span><span class="cert-val">${CFG.subjectId}</span></div>
            <div class="cert-cell"><span class="cert-label">CLEARANCE RANK</span><span class="cert-val">${rankShort}</span></div>
            <div class="cert-cell"><span class="cert-label">TIMESTAMP</span><span class="cert-val">${dateStr}</span></div>
            <div class="cert-cell"><span class="cert-label">SERIAL CODE</span><span class="cert-val">${serial}</span></div>
          </div>
          <div class="wordle-box" style="margin-bottom:10px">${shareReport}</div>
          <button type="button" class="dos-btn dos-btn-accent" id="e5-copy-cert-btn" style="margin-bottom:8px">📋 스포일러 없는 사건 보고서 복사</button>
          <div class="btn-row">
            <button type="button" class="dos-btn" id="e5-dl-cert-btn">🖼 인증서 저장</button>
            <a class="dos-btn" style="text-align:center;text-decoration:none" href="${CFG.channelUrl}" target="_blank" rel="noopener">▶ 채널 가기</a>
          </div>
        </div>
        ${buildStampArchiveHtml("ep05")}
      </section>
    `;

    document.getElementById("e5-copy-cert-btn").addEventListener("click", async (e) => {
      trackEvent("report_copied", { episode: "ep05", source: isHidden ? "cert_hidden" : "cert_true" });
      try {
        await navigator.clipboard.writeText(shareReport);
        playTone(1046, 0.1, "square", 0.08);
        e.target.textContent = "✅ 복사 완료! 댓글이나 SNS에 공유해 보세요";
      } catch {
        prompt("아래 사건 보고서를 복사해 공유해 보세요:", shareReport);
      }
    });

    document.getElementById("e5-dl-cert-btn").addEventListener("click", () => {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      const g = c.getContext("2d");
      g.fillStyle = "#0000aa";
      g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = "#55ffff";
      g.lineWidth = 10;
      g.strokeRect(48, 48, c.width - 96, c.height - 96);
      g.strokeRect(64, 64, c.width - 128, c.height - 128);

      g.fillStyle = "#ffff55";
      g.font = "800 34px Consolas, monospace";
      g.fillText("EXIT LAB // PHASE 05 CLEARANCE", 104, 160);

      g.fillStyle = "#ffffff";
      g.font = "800 54px Malgun Gothic, sans-serif";
      g.fillText("EP.05 은하 비디오 (1998)", 104, 270);
      g.fillText(isHidden ? "ARCHIVE V-98 히든 인증" : "Tape Loop 탈출 해결 인증", 104, 350);

      g.fillStyle = "#55ff55";
      g.font = "800 40px Consolas, monospace";
      g.fillText(rankLabel, 104, 450);

      g.fillStyle = "#000066";
      g.fillRect(104, 520, 872, 420);
      g.fillStyle = "#ffffff";
      g.font = "600 34px Consolas, monospace";
      g.fillText(`SUBJECT : ${CFG.subjectId}`, 144, 610);
      g.fillText(`RANK    : ${rankShort}`, 144, 690);
      g.fillText(`DATE    : ${dateStr}`, 144, 770);
      g.fillText(`SERIAL  : ${serial}`, 144, 850);

      g.fillStyle = "#b8d8ff";
      g.font = "500 28px Malgun Gothic, sans-serif";
      g.fillText("YouTube: EXIT LAB (@exitlab_kr)", 104, 1210);

      const a = document.createElement("a");
      a.download = `EXITLAB_EP05_${rankShort.replace(/\s+/g, "_")}.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }

  // =========================================================================
  // EP.06 MODE A: SEOWON HIGH SCHOOL PA CONTROLLER v1.8 (?id=ep06_pa)
  // SHA-256 verification + XOR/Base64 decryption (zero plaintext spoilers!)
  // =========================================================================
  function renderEp06Pa() {
    setTheme("broadcast_room_pa");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.06 서원고 교내 방송·종소리 관리기 v1.8");
    const pz = CFG.puzzles.ep06_pa;
    const introUrl = getYoutubeUrl("N0_INTRO", "ep06") || CFG.channelUrl;
    const trueUrl = getYoutubeUrl("N3_TRUE", "ep06");

    const metaPill = document.getElementById("meta-pill");
    if (metaPill) metaPill.textContent = "PA-SYS v1.8 // SEOWON";
    document.title = `EXIT LAB — ${pz.systemTitle}`;

    const alertsHtml = pz.systemAlerts.map((a) => `
      <div class="win98-alert-row">
        <span class="win98-badge ${a.level}">${a.code}</span>
        <span>${a.text}</span>
      </div>
    `).join("");

    app.innerHTML = `
      <section class="card">
        <div class="win98-titlebar">
          <span>🔊 ${pz.systemTitle}</span>
          <div class="win98-winbtns" aria-hidden="true">
            <span class="win98-winbtn">_</span>
            <span class="win98-winbtn">□</span>
            <span class="win98-winbtn">×</span>
          </div>
        </div>
        <div class="win98-body">
          <p class="subtitle" style="margin-bottom:10px;font-size:12.4px">
            ${pz.roomLabel} · 영상 속 일과표, 방송 수리 일지, 인수인계 수첩 단서를 조합해 마이크 잠금을 해제하고 정상 구역으로 구조를 요청하세요.
          </p>

          <div class="win98-tabs" role="tablist">
            <button type="button" class="win98-tab active" data-tab="chime">1. 종소리 예약</button>
            <button type="button" class="win98-tab" data-tab="zones">2. 구역 방송</button>
            <button type="button" class="win98-tab" data-tab="admin">3. 관리자 기록</button>
          </div>

          <!-- TAB 1: Chime Schedule Override -->
          <div id="pa-panel-chime" class="win98-panel">
            <div class="win98-inset">${alertsHtml}</div>
            <div class="win98-field">
              <label for="pa-chime-input">오류 난 교시의 시작 시각 4자리 입력 (예: 0940)</label>
              <input id="pa-chime-input" class="win98-input" type="text" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="HHMM 4자리" />
            </div>
            <button type="button" class="win98-btn win98-btn-primary" id="pa-chime-submit">🔔 종소리 예약 취소 실행</button>
            <div id="pa-chime-out" class="win98-output hidden"></div>
          </div>

          <!-- TAB 2: 6 PA Zone Buttons + ALL Danger Button -->
          <div id="pa-panel-zones" class="win98-panel hidden">
            <div class="win98-inset" id="pa-mic-banner">
              <strong>수동 마이크 상태:</strong> <span id="pa-mic-state" style="color:#b01818;font-weight:800">🔒 잠김 (먼저 [1. 종소리 예약] 탭에서 오류 예약 취소 필요)</span>
            </div>
            <div class="pa-zone-grid" id="pa-zone-grid">
              ${[1, 2, 3, 4, 5, 6].map((n) => `
                <button type="button" class="pa-zone-btn" data-zone="${n}">
                  <span>${n}번 구역</span>
                  <span class="pa-zone-sub">라벨 훼손</span>
                </button>
              `).join("")}
            </div>
            <button type="button" class="win98-btn win98-btn-danger" id="pa-all-btn">⚠ 전체 방송 (ALL ZONES)</button>
            <div id="pa-zone-out" class="win98-output hidden"></div>
          </div>

          <!-- TAB 3: Hidden Admin Archive (True Gatekeeping) -->
          <div id="pa-panel-admin" class="win98-panel hidden">
            <div class="win98-inset">
              <strong>[관리자 비공개 기록 보관함]</strong><br/>
              카세트 정리함 아래 숨겨진 메모에서 확인한 <strong>4자리 관리자 코드</strong>를 입력하세요. 검증을 통과하면 유튜브 최종 화면에 노출되지 않는 히든 엔딩 전용 경로가 개방됩니다.
            </div>
            <div class="win98-field">
              <label for="pa-admin-input">관리자 비공개 코드 4자리</label>
              <input id="pa-admin-input" class="win98-input" type="text" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="4자리 코드" />
            </div>
            <button type="button" class="win98-btn win98-btn-primary" id="pa-admin-submit">🗂 비공개 음성 기록 열기</button>
            <div id="pa-admin-out" class="win98-output hidden"></div>
          </div>

          <div class="win98-statusbar">
            <div class="win98-status-cell" id="pa-status-left">CHIME: ERR-04 LOCKED</div>
            <div class="win98-status-cell" id="pa-status-right">MIC: DISABLED</div>
          </div>
        </div>
      </section>
    `;

    let chimeUnlocked = false;
    const tabBtns = [...document.querySelectorAll(".win98-tab")];
    const panels = {
      chime: document.getElementById("pa-panel-chime"),
      zones: document.getElementById("pa-panel-zones"),
      admin: document.getElementById("pa-panel-admin"),
    };

    function switchTab(key) {
      playTone(620, 0.04, "square", 0.05);
      tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === key));
      Object.entries(panels).forEach(([k, el]) => el.classList.toggle("hidden", k !== key));
    }
    tabBtns.forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

    // Tab 1: Chime schedule cancel (SHA-256 + XOR)
    const chimeInp = document.getElementById("pa-chime-input");
    const chimeOut = document.getElementById("pa-chime-out");
    const micState = document.getElementById("pa-mic-state");
    const stLeft = document.getElementById("pa-status-left");
    const stRight = document.getElementById("pa-status-right");

    async function verifyChime() {
      const code = (chimeInp.value || "").replace(/[^0-9]/g, "");
      chimeOut.classList.remove("hidden");
      if (code.length !== 4) {
        playTone(180, 0.16, "sawtooth", 0.09);
        chimeOut.className = "win98-output err";
        chimeOut.textContent = "오류: 교시 시작 시각 숫자 4자리(HHMM)를 입력하세요.";
        return;
      }
      const digest = await sha256Hex(code);
      if (digest === pz.chimeCodeSha256) {
        chimeUnlocked = true;
        const msg = xorBase64Decode(pz.encryptedChimeMsg, code);
        trackEvent("puzzle_solved", { episode: "ep06", puzzle: "ep06_chime_unlock" });
        playTone(659, 0.09, "triangle", 0.11);
        setTimeout(() => playTone(880, 0.14, "triangle", 0.11), 100);
        chimeOut.className = "win98-output ok";
        chimeOut.innerHTML = `
          <div><strong>✅ ${msg}</strong></div>
          <button type="button" class="win98-btn win98-btn-primary" id="pa-goto-zones-btn" style="margin-top:9px">2. 구역 방송 버튼 확인으로 이동 ▶</button>
        `;
        micState.textContent = "🔓 사용 가능 (정상 구역 버튼 1개만 단독 선택하세요)";
        micState.style.color = "#0b6e35";
        stLeft.textContent = "CHIME: CANCELLED OK";
        stRight.textContent = "MIC: READY";
        document.getElementById("pa-goto-zones-btn").addEventListener("click", () => switchTab("zones"));
      } else {
        playTone(155, 0.2, "sawtooth", 0.1);
        chimeOut.className = "win98-output err";
        chimeOut.textContent = "승인 거부: 해당 시각에는 예약 오류가 없습니다. 벽면 일과표에서 울리지 않은 교시의 시작 시각 4자리를 다시 확인하세요.";
      }
    }
    document.getElementById("pa-chime-submit").addEventListener("click", verifyChime);
    chimeInp.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyChime(); });

    // Tab 2: PA Zone selection
    const zoneOut = document.getElementById("pa-zone-out");
    const zoneBtns = [...document.querySelectorAll(".pa-zone-btn")];

    document.getElementById("pa-all-btn").addEventListener("click", () => {
      playTone(130, 0.28, "sawtooth", 0.13);
      zoneOut.classList.remove("hidden");
      zoneOut.className = "win98-output err";
      zoneOut.innerHTML = "<strong>⚠ [누전·과부하 경고] 전체 방송 송출 차단!</strong><br/>인수인계 수첩 수칙에 따라 고장 난 별관 스피커 회선이 포함된 '전체 방송'은 앰프 쇼트 및 차단기 트립을 유발합니다. 반드시 정상 구역 번호 1개만 선택하세요.";
    });

    document.getElementById("pa-zone-grid").addEventListener("click", async (e) => {
      const btn = e.target.closest(".pa-zone-btn");
      if (!btn) return;
      const num = btn.dataset.zone;
      const key = `ZONE|${num}`;
      const digest = await sha256Hex(key);

      zoneBtns.forEach((b) => b.classList.remove("active-ok", "active-err"));
      zoneOut.classList.remove("hidden");

      if (digest === pz.dangerZoneSha256) {
        btn.classList.add("active-err");
        playTone(135, 0.25, "sawtooth", 0.12);
        zoneOut.className = "win98-output err";
        zoneOut.innerHTML = `<strong>⚠ [${num}번 구역 — 완전 고장 · 누전 위험!]</strong><br/>방송 수리 요청 일지에 '완전 고장·누전 위험'으로 기재된 위험 회선입니다. 즉시 선택을 중단하세요!`;
        return;
      }

      if (digest === pz.safeZoneSha256) {
        if (!chimeUnlocked) {
          btn.classList.add("active-ok");
          playTone(330, 0.14, "square", 0.08);
          zoneOut.className = "win98-output warn";
          zoneOut.innerHTML = `
            <strong>🔒 [${num}번 구역 회선 정상 — 단, 수동 마이크 잠김]</strong><br/>
            정상 구역 번호를 정확히 찾으셨습니다! 다만 종소리 오류로 수동 마이크가 아직 잠겨 있습니다. 먼저 <strong>[1. 종소리 예약]</strong> 탭에서 오류 교시 시작 시각 4자리를 입력해 예약을 취소하세요.
            <button type="button" class="win98-btn" id="pa-back-chime-btn" style="margin-top:8px">1. 종소리 예약 탭으로 이동</button>
          `;
          document.getElementById("pa-back-chime-btn").addEventListener("click", () => switchTab("chime"));
          return;
        }

        btn.classList.add("active-ok");
        const safeMsg = xorBase64Decode(pz.encryptedSafeZoneMsg, key);
        recordClearStamp("ep06", "true");
        trackEvent("puzzle_solved", { episode: "ep06", puzzle: "ep06_pa_true" });
        playTone(659, 0.09, "triangle", 0.12);
        setTimeout(() => playTone(880, 0.11, "triangle", 0.12), 95);
        setTimeout(() => playTone(1046, 0.18, "triangle", 0.12), 195);

        const now = new Date();
        const serial = `EXL-06-TRUE-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const reportText = [
          "[EXIT LAB 사건 보고서 #06]",
          "봉인된 학교 방송실: 4교시 종이 울리지 않는다",
          "🔔 종소리 예약 오류 해제 완료 ████",
          "🔊 정상 방송 구역 단독 송출 성공",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

        zoneOut.className = "win98-output ok";
        zoneOut.innerHTML = `
          <div style="font-weight:800;color:#0b6e35;margin-bottom:6px">✅ ${safeMsg}</div>
          <div class="wordle-box" style="margin-bottom:10px">${reportText}</div>
          <button type="button" class="win98-btn" id="pa-copy-true-btn" style="margin-bottom:8px">📋 스포일러 없는 사건 보고서 복사</button>
          ${
            trueUrl
              ? `<a class="win98-btn win98-btn-primary" href="${trueUrl}">정상 구역으로 당직실 구조 요청 (트루 엔딩) ▶</a>`
              : `<div style="font-size:11.5px;color:#444444"><em>※ EP.06 영상 업로드 후 <code>config.js</code>의 <code>ep06.youtubeIds.N3_TRUE</code>를 연결하면 트루 엔딩 직행 버튼이 활성화됩니다.</em></div>`
          }
        `;
        document.getElementById("pa-copy-true-btn").addEventListener("click", async (ev) => {
          trackEvent("report_copied", { episode: "ep06", source: "pa_true" });
          try {
            await navigator.clipboard.writeText(reportText);
            playTone(988, 0.08, "sine", 0.08);
            ev.target.textContent = "✅ 복사 완료! 유튜브 댓글에 붙여넣으세요";
          } catch {
            prompt("아래 사건 보고서를 복사해 공유해 보세요:", reportText);
          }
        });
      } else {
        btn.classList.add("active-err");
        playTone(185, 0.16, "sawtooth", 0.09);
        zoneOut.className = "win98-output warn";
        zoneOut.innerHTML = `<strong>[${num}번 구역 — 출력 불량]</strong><br/>방송 수리 요청 일지에 고장·단선 구역으로 기록된 회선입니다. 수리 일지에 없는 단 하나의 정상 번호를 소거법으로 찾아보세요.`;
      }
    });

    // Tab 3: Hidden Admin Record (True Gatekeeping)
    const adminInp = document.getElementById("pa-admin-input");
    const adminOut = document.getElementById("pa-admin-out");

    async function verifyAdmin() {
      const code = (adminInp.value || "").replace(/[^0-9]/g, "");
      adminOut.classList.remove("hidden");
      if (code.length !== 4) {
        playTone(180, 0.16, "sawtooth", 0.09);
        adminOut.className = "win98-output err";
        adminOut.textContent = "오류: 관리자 비공개 코드 숫자 4자리를 입력하세요.";
        return;
      }
      const digest = await sha256Hex(code);
      if (digest === pz.hiddenCodeSha256) {
        const memo = xorBase64Decode(pz.encryptedHiddenMemo, code);
        const hiddenVid = pz.encryptedHiddenId ? xorBase64Decode(pz.encryptedHiddenId, code).trim() : "";
        const hiddenUrl = hiddenVid ? `https://youtu.be/${hiddenVid}` : null;

        recordClearStamp("ep06", "hidden");
        trackEvent("puzzle_solved", { episode: "ep06", puzzle: "ep06_pa_hidden" });
        playTone(784, 0.09, "triangle", 0.11);
        setTimeout(() => playTone(1046, 0.11, "triangle", 0.11), 90);
        setTimeout(() => playTone(1318, 0.16, "triangle", 0.11), 190);

        const now = new Date();
        const serial = `EXL-06-S04-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const hiddenReport = [
          "[EXIT LAB 사건 보고서 #06]",
          "봉인된 학교 방송실: 4교시 종이 울리지 않는다",
          "🎙 히든 원본 기록 해독 완료 (GRADE S+)",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

        adminOut.className = "win98-output ok";
        adminOut.innerHTML = `
          <div style="font-weight:800;color:#000080;margin-bottom:8px;padding:8px;background:#eef3ff;border:1px dashed #000080">${memo}</div>
          <div class="wordle-box" style="margin-bottom:10px">${hiddenReport}</div>
          <button type="button" class="win98-btn" id="pa-copy-hid-btn" style="margin-bottom:8px">📋 GRADE S+ 사건 보고서 복사</button>
          ${
            hiddenUrl
              ? `<a class="win98-btn win98-btn-primary" href="${hiddenUrl}">비공개 원본 음성 기록 재생 (히든 엔딩 직행) ▶</a>`
              : `<div style="font-size:11.5px;color:#444444"><em>※ EP.06 업로드 완료 후 <code>config.js</code>의 <code>encryptedHiddenId</code>(XOR+Base64)를 반영하면 히든 엔딩 비밀 링크가 전용 개방됩니다.</em></div>`
          }
        `;
        document.getElementById("pa-copy-hid-btn").addEventListener("click", async (ev) => {
          trackEvent("report_copied", { episode: "ep06", source: "pa_hidden" });
          try {
            await navigator.clipboard.writeText(hiddenReport);
            playTone(1174, 0.08, "sine", 0.08);
            ev.target.textContent = "✅ 복사 완료! GRADE S+ 기록을 공유해 보세요";
          } catch {
            prompt("아래 사건 보고서를 복사해 공유해 보세요:", hiddenReport);
          }
        });
      } else {
        playTone(155, 0.22, "sawtooth", 0.11);
        adminOut.className = "win98-output err";
        adminOut.textContent = "접근 거부: 유효하지 않은 관리자 코드입니다. 카세트 정리함 아래를 다시 확인하세요.";
      }
    }
    document.getElementById("pa-admin-submit").addEventListener("click", verifyAdmin);
    adminInp.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyAdmin(); });
  }

  // =========================================================================
  // EP.06 MODE B: CLEARANCE CERTIFICATE (?id=ep06_clear&ending=true|hidden)
  // =========================================================================
  function renderEp06ClearBadge() {
    setTheme("broadcast_room_pa");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.06 봉인된 학교 방송실");
    const isHidden = endingParam === "secret" || endingParam === "hidden";
    recordClearStamp("ep06", isHidden ? "hidden" : "true");
    const rankLabel = isHidden ? "SECTOR S-04 // GRADE S+" : "TRUE ENDING // GRADE A";
    const rankShort = isHidden ? "SECTOR S-04" : "TRUE CLEAR";
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const serial = `EXL-06-${isHidden ? "S04" : "TRUE6"}-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
    const introUrl = getYoutubeUrl("N0_INTRO", "ep06") || CFG.channelUrl;
    const shareReport = isHidden
      ? [
          "[EXIT LAB 사건 보고서 #06]",
          "봉인된 학교 방송실: 4교시 종이 울리지 않는다",
          "🎙 SECTOR S-04 히든 해금 (GRADE S+)",
          `인증번호: ${serial}`,
          `당신도 4교시 종소리의 진실을 찾을 수 있을까? ▶ ${introUrl}`,
        ].join("\n")
      : [
          "[EXIT LAB 사건 보고서 #06]",
          "봉인된 학교 방송실: 4교시 종이 울리지 않는다",
          "🔔 종소리 오류 해제 · 정상 구역 구조 요청 성공",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

    document.title = `EXIT LAB — EP.06 클리어 인증서 (${rankShort})`;
    app.innerHTML = `
      <section class="card">
        <div class="win98-titlebar">
          <span>🏆 EXIT LAB PHASE 06 CLEARANCE</span>
          <span>[${rankShort}]</span>
        </div>
        <div class="win98-body">
          <div class="win98-panel">
            <div style="font-family:var(--font-mono);font-weight:800;color:${isHidden ? "#8a5a00" : "#000080"};margin-bottom:6px">${rankLabel}</div>
            <h1 style="font-size:19px;margin:0 0 8px;color:#111111">6단계 서원고 방송실 사건 해결 인증서</h1>
            <p class="subtitle">${
              isHidden
                ? "축하합니다! 비공개 관리자 코드를 해독해 EXIT LAB 음향 반응 실험 구역 S-04의 원본 음성 기록에 도달했습니다."
                : "축하합니다! 4교시 종소리 예약 오류를 해제하고 유일한 정상 방송 구역으로 당직실 구조를 요청해 탈출했습니다."
            }</p>
            <div class="cert-grid">
              <div class="cert-cell"><span class="cert-label">SUBJECT ID</span><span class="cert-val">${CFG.subjectId}</span></div>
              <div class="cert-cell"><span class="cert-label">CLEARANCE RANK</span><span class="cert-val">${rankShort}</span></div>
              <div class="cert-cell"><span class="cert-label">TIMESTAMP</span><span class="cert-val">${dateStr}</span></div>
              <div class="cert-cell"><span class="cert-label">SERIAL CODE</span><span class="cert-val">${serial}</span></div>
            </div>
            <div class="wordle-box" style="margin-bottom:10px">${shareReport}</div>
            <button type="button" class="win98-btn win98-btn-primary" id="e6-copy-cert-btn" style="margin-bottom:8px">📋 스포일러 없는 사건 보고서 복사</button>
            <div class="btn-row">
              <button type="button" class="win98-btn" id="e6-dl-cert-btn">🖼 인증서 저장</button>
              <a class="win98-btn" href="${CFG.channelUrl}" target="_blank" rel="noopener">▶ 채널 가기</a>
            </div>
          </div>
          ${buildStampArchiveHtml("ep06")}
        </div>
      </section>
    `;

    document.getElementById("e6-copy-cert-btn").addEventListener("click", async (e) => {
      trackEvent("report_copied", { episode: "ep06", source: isHidden ? "cert_hidden" : "cert_true" });
      try {
        await navigator.clipboard.writeText(shareReport);
        playTone(1046, 0.09, "triangle", 0.09);
        e.target.textContent = "✅ 복사 완료! 댓글이나 SNS에 공유해 보세요";
      } catch {
        prompt("아래 사건 보고서를 복사해 공유해 보세요:", shareReport);
      }
    });

    document.getElementById("e6-dl-cert-btn").addEventListener("click", () => {
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      const g = c.getContext("2d");
      g.fillStyle = "#c0c0c0";
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#000080";
      g.fillRect(48, 48, c.width - 96, 86);
      g.strokeStyle = "#404040";
      g.lineWidth = 8;
      g.strokeRect(48, 48, c.width - 96, c.height - 96);

      g.fillStyle = "#ffffff";
      g.font = "800 34px Consolas, monospace";
      g.fillText("EXIT LAB // PHASE 06 CLEARANCE", 84, 104);

      g.fillStyle = "#111111";
      g.font = "800 54px Malgun Gothic, sans-serif";
      g.fillText("EP.06 봉인된 학교 방송실", 96, 250);
      g.fillText(isHidden ? "SECTOR S-04 히든 인증" : "4교시 종소리 탈출 인증", 96, 330);

      g.fillStyle = isHidden ? "#8a5a00" : "#000080";
      g.font = "800 40px Consolas, monospace";
      g.fillText(rankLabel, 96, 430);

      g.fillStyle = "#ffffff";
      g.fillRect(96, 500, 888, 420);
      g.strokeStyle = "#808080";
      g.lineWidth = 4;
      g.strokeRect(96, 500, 888, 420);

      g.fillStyle = "#111111";
      g.font = "700 34px Consolas, monospace";
      g.fillText(`SUBJECT : ${CFG.subjectId}`, 140, 590);
      g.fillText(`RANK    : ${rankShort}`, 140, 670);
      g.fillText(`DATE    : ${dateStr}`, 140, 750);
      g.fillText(`SERIAL  : ${serial}`, 140, 830);

      g.fillStyle = "#333333";
      g.font = "600 28px Malgun Gothic, sans-serif";
      g.fillText("YouTube: EXIT LAB (@exitlab_kr)", 96, 1210);

      const a = document.createElement("a");
      a.download = `EXITLAB_EP06_${rankShort.replace(/\s+/g, "_")}.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    });
  }

  // =========================================================================
  // HUB (No ?id parameter) — Spoiler-Free Public Index
  // (Clear certificates, spoiler clues, and unreleased episodes are hidden here
  //  and remain accessible only via direct ?id=... links inside YouTube videos.)
  // =========================================================================
  function renderHub() {
    setTheme("gosiwon_notebook");
    setFooterLabel("EXIT LAB (@exitlab_kr) · FIELD TERMINAL HUB");
    document.title = "EXIT LAB — 현장 단말기 허브";

    const ep07Intro = getYoutubeUrl("N0_INTRO", "ep07");
    const ep06Intro = getYoutubeUrl("N0_INTRO", "ep06");
    const ep05Intro = getYoutubeUrl("N0_INTRO", "ep05");
    const ep04Intro = getYoutubeUrl("N0_INTRO", "ep04");
    const ep03Intro = getYoutubeUrl("N0_INTRO", "ep03");
    const ep02Intro = getYoutubeUrl("N0_INTRO", "ep02");
    const ep01Intro = CFG.ep01 && CFG.ep01.youtubeIds && CFG.ep01.youtubeIds.N0_INTRO
      ? `https://youtu.be/${CFG.ep01.youtubeIds.N0_INTRO}`
      : null;

    const ep07Released = !(CFG.ep07 && CFG.ep07.releaseAt) || Date.now() >= Date.parse(CFG.ep07.releaseAt);
    const ep07Block = (ep07Intro && ep07Released)
      ? `
        <div class="hub-section-title">EP.07 — 폐쇄된 야간 종합병원: 제4병동 MRI실</div>
        <div class="hub-list">
          <a class="hub-item" href="${ep07Intro}" target="_blank" rel="noopener">
            <div>
              <div class="hub-item-title">▶ EP.07 유튜브 본편 시작하기</div>
              <div class="hub-item-sub">꺼지지 않은 MRI 자석과 지하 2층 제4병동 1인칭 방탈출</div>
            </div>
            <span class="hub-tag">PLAY</span>
          </a>
          <a class="hub-item" href="?id=ep07_mri">
            <div>
              <div class="hub-item-title">제4병동 EMR · MRI 안전 제어 v2.1</div>
              <div class="hub-item-sub">자석 안전 해제 · 지하 2층 비상구 개방 및 비공개 의무기록 단말기</div>
            </div>
            <span class="hub-tag">EMR</span>
          </a>
        </div>
      `
      : "";

    const ep06Released = !(CFG.ep06 && CFG.ep06.releaseAt) || Date.now() >= Date.parse(CFG.ep06.releaseAt);
    const ep06Block = (ep06Intro && ep06Released)
      ? `
        <div class="hub-section-title">EP.06 — 봉인된 학교 방송실: 4교시 종이 울리지 않는다</div>
        <div class="hub-list">
          <a class="hub-item" href="${ep06Intro}" target="_blank" rel="noopener">
            <div>
              <div class="hub-item-title">▶ EP.06 유튜브 본편 시작하기</div>
              <div class="hub-item-sub">방과 후 봉인된 서원고 3층 방송실 1인칭 방탈출</div>
            </div>
            <span class="hub-tag">PLAY</span>
          </a>
          <a class="hub-item" href="?id=ep06_pa">
            <div>
              <div class="hub-item-title">서원고 교내 방송·종소리 관리기 v1.8</div>
              <div class="hub-item-sub">종소리 예약 취소 · 정상 방송 구역 선택 및 관리자 기록 단말기</div>
            </div>
            <span class="hub-tag">WIN98</span>
          </a>
        </div>
      `
      : "";

    const ep05Released = !(CFG.ep05 && CFG.ep05.releaseAt) || Date.now() >= Date.parse(CFG.ep05.releaseAt);
    const ep05Block = (ep05Intro && ep05Released)
      ? `
        <div class="hub-section-title">EP.05 — 1998년과 오늘이 겹치는 비디오 대여점</div>
        <div class="hub-list">
          <a class="hub-item" href="${ep05Intro}" target="_blank" rel="noopener">
            <div>
              <div class="hub-item-title">▶ EP.05 유튜브 본편 시작하기</div>
              <div class="hub-item-sub">1998년 CCTV와 오늘이 겹치는 아날로그 타임루프 방탈출</div>
            </div>
            <span class="hub-tag">PLAY</span>
          </a>
          <a class="hub-item" href="?id=ep05_dos">
            <div>
              <div class="hub-item-title">은하비디오 DOS 관리 v2.4</div>
              <div class="hub-item-sub">1998년 마감 정산 전표 복구 및 기밀 회원번호 조회 단말기</div>
            </div>
            <span class="hub-tag">MS-DOS</span>
          </a>
        </div>
      `
      : "";

    const ep04Block = ep04Intro
      ? `
        <div class="hub-section-title">EP.04 — 고시원 302호: 벽 너머의 거짓말</div>
        <div class="hub-list">
          <a class="hub-item" href="${ep04Intro}" target="_blank" rel="noopener">
            <div>
              <div class="hub-item-title">▶ EP.04 유튜브 본편 시작하기</div>
              <div class="hub-item-sub">영상을 플레이하며 단서를 모은 뒤 단말기에 접속하세요</div>
            </div>
            <span class="hub-tag">PLAY</span>
          </a>
          <a class="hub-item" href="?id=ep04_notebook">
            <div>
              <div class="hub-item-title">302호 사건 현장 추리 수첩</div>
              <div class="hub-item-sub">3인 진술·현장 단서 대조 및 기밀 기록 조회 단말기</div>
            </div>
            <span class="hub-tag">NOTEBOOK</span>
          </a>
        </div>
      `
      : "";

    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">EXIT LAB // FIELD TERMINAL HUB</p>
        <h1>EXIT LAB 인터랙티브 현장 단말기</h1>
        <p class="subtitle">스포일러 방지를 위해 엔딩 인증서와 단서 해독 페이지는 유튜브 영상 내 링크로만 개방됩니다. 먼저 유튜브 본편을 플레이해 주세요.</p>

        ${buildStampArchiveHtml()}

        ${ep07Block}

        ${ep06Block}

        ${ep05Block}

        ${ep04Block}

        <div class="hub-section-title">EP.03 — 멈춰버린 13층의 엘리베이터</div>
        <div class="hub-list">
          ${
            ep03Intro
              ? `<a class="hub-item" href="${ep03Intro}" target="_blank" rel="noopener">
                  <div>
                    <div class="hub-item-title">▶ EP.03 유튜브 본편 시작하기</div>
                    <div class="hub-item-sub">1인칭 엘리베이터 인터랙티브 방탈출</div>
                  </div>
                  <span class="hub-tag">PLAY</span>
                </a>`
              : ""
          }
          <a class="hub-item" href="?id=ep03_tuner">
            <div>
              <div class="hub-item-title">비상 인터폰 주파수 튜너</div>
              <div class="hub-item-sub">비상 주파수 동조 및 암호화 패킷 복호화 단말기</div>
            </div>
            <span class="hub-tag">TUNER</span>
          </a>
          <a class="hub-item" href="?id=ep03_keypad">
            <div>
              <div class="hub-item-title">13F 오버라이드 키패드</div>
              <div class="hub-item-sub">4자리 오버라이드 코드 입력 및 비상 제동 해제</div>
            </div>
            <span class="hub-tag">KEYPAD</span>
          </a>
        </div>

        <div class="hub-section-title">EP.02 — 막차 이후의 0번 승강장</div>
        <div class="hub-list">
          ${
            ep02Intro
              ? `<a class="hub-item" href="${ep02Intro}" target="_blank" rel="noopener">
                  <div>
                    <div class="hub-item-title">▶ EP.02 유튜브 본편 시작하기</div>
                    <div class="hub-item-sub">자정 이후 0번 승강장 1인칭 방탈출</div>
                  </div>
                  <span class="hub-tag">PLAY</span>
                </a>`
              : ""
          }
          <a class="hub-item" href="?id=ep02_panel">
            <div>
              <div class="hub-item-title">상단 점검 커버 4자리 키패드</div>
              <div class="hub-item-sub">4자리 보안 코드 입력 및 점검 커버 해제</div>
            </div>
            <span class="hub-tag">NUMPAD</span>
          </a>
          <a class="hub-item" href="?id=ep02_radio">
            <div>
              <div class="hub-item-title">기관실 무전기 주파수 다이얼</div>
              <div class="hub-item-sub">비상 주파수 동조 및 숨겨진 음성 기록 수신</div>
            </div>
            <span class="hub-tag">TUNER</span>
          </a>
        </div>

        ${
          ep01Intro
            ? `<div class="hub-section-title">EP.01 — 자정의 404호</div>
               <div class="hub-list">
                 <a class="hub-item" href="${ep01Intro}" target="_blank" rel="noopener">
                   <div>
                     <div class="hub-item-title">▶ EP.01 유튜브 본편 시작하기</div>
                     <div class="hub-item-sub">EXIT LAB 파일럿 1인칭 호텔 방탈출</div>
                   </div>
                   <span class="hub-tag">PLAY</span>
                 </a>
               </div>`
            : ""
        }
      </section>
    `;
  }

  // =========================================================================
  // EP.07 MODE: HANBIT HOSPITAL WARD 4 EMR · MRI CONTROL (?id=ep07_mri)
  // =========================================================================
  function renderEp07Mri() {
    const pz = CFG.puzzles.ep07_mri;
    setTheme(pz.theme || "hospital_ward4_mri");
    setFooterLabel("EXIT LAB (@exitlab_kr) · EP.07 제4병동 MRI실");
    document.title = "EXIT LAB — 제4병동 EMR · MRI 안전 제어 v2.1 (EP.07)";

    const introUrl = getYoutubeUrl("N0_INTRO", "ep07") || CFG.channelUrl;
    const trueUrl = getYoutubeUrl("N3_TRUE", "ep07");
    let magnetOff = false;

    const alertsHtml = (pz.systemAlerts || [])
      .map((a) => `<div class="emr-alert ${a.level}"><strong>[${a.code}]</strong> ${a.text}</div>`)
      .join("");

    const exitsHtml = (pz.exitZones || [])
      .map(
        (z) => `
          <button type="button" class="emr-exit-btn" data-exit="${z.num}">
            <div style="font-weight:800;font-size:14px">${z.name} — ${z.desc}</div>
          </button>
        `,
      )
      .join("");

    app.innerHTML = `
      <section class="card" style="padding:0;overflow:hidden">
        <div class="emr-topbar">
          <span>🏥 ${pz.systemTitle}</span>
          <span id="mri-status-badge" class="emr-badge danger">MAGNET ACTIVE · 위험</span>
        </div>
        <div style="padding:18px">
          <div style="font-size:12px;color:#93c5fd;margin-bottom:10px;font-family:var(--font-mono)">${pz.roomLabel}</div>
          <div id="mri-alerts">${alertsHtml}</div>

          <div class="emr-tabs">
            <button type="button" class="emr-tab active" data-tab="magnet">1. 자석 안전 해제</button>
            <button type="button" class="emr-tab" data-tab="exit">2. 비상구 개방</button>
            <button type="button" class="emr-tab" data-tab="hidden">3. 비공개 의무기록</button>
          </div>

          <div id="mri-pane-magnet">
            <p class="subtitle" style="margin-bottom:10px">철거 전 감자 95% 대기 중입니다. 안전 수칙 안내문에 따라 <strong>안전 해제 코드 4자리</strong>를 입력하십시오.</p>
            <input type="text" id="mri-code-input" class="emr-input" inputmode="numeric" maxlength="4" placeholder="____" autocomplete="off" />
            <button type="button" class="emr-btn emr-btn-primary" id="mri-code-submit">안전 해제 실행 ▶</button>
            <div id="mri-code-out" class="emr-out hidden"></div>
          </div>

          <div id="mri-pane-exit" class="hidden">
            <p class="subtitle" style="margin-bottom:10px">지하 2층 비상 연결문 4곳 중 <strong>지상 경비실 계단으로 연결된 유일한 정상 출구</strong> 1곳을 선택하세요.</p>
            <div class="emr-exit-grid" id="mri-exit-grid">${exitsHtml}</div>
            <div id="mri-exit-out" class="emr-out hidden"></div>
          </div>

          <div id="mri-pane-hidden" class="hidden">
            <p class="subtitle" style="margin-bottom:10px">관리자 전용 비공개 의무기록 아카이브입니다. 병동 어딘가에서 발견한 <strong>4자리 기밀 코드</strong>를 입력하세요.</p>
            <input type="text" id="mri-hidden-input" class="emr-input" inputmode="numeric" maxlength="4" placeholder="____" autocomplete="off" />
            <button type="button" class="emr-btn emr-btn-primary" id="mri-hidden-submit">비공개 의무기록 조회 ▶</button>
            <div id="mri-hidden-out" class="emr-out hidden"></div>
          </div>
        </div>
      </section>
    `;

    const tabs = [...document.querySelectorAll(".emr-tab")];
    const panes = {
      magnet: document.getElementById("mri-pane-magnet"),
      exit: document.getElementById("mri-pane-exit"),
      hidden: document.getElementById("mri-pane-hidden"),
    };
    function switchTab(name) {
      tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
      Object.entries(panes).forEach(([k, el]) => el.classList.toggle("hidden", k !== name));
    }
    tabs.forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));

    const badge = document.getElementById("mri-status-badge");
    const codeInp = document.getElementById("mri-code-input");
    const codeOut = document.getElementById("mri-code-out");

    async function verifyMagnet() {
      const code = (codeInp.value || "").replace(/[^0-9]/g, "");
      codeOut.classList.remove("hidden");
      if (code.length !== 4) {
        playTone(170, 0.16, "sawtooth", 0.09);
        codeOut.className = "emr-out err";
        codeOut.textContent = "오류: 숫자 4자리를 입력하세요.";
        return;
      }
      if ((await sha256Hex(code)) === pz.magnetCodeSha256) {
        magnetOff = true;
        badge.className = "emr-badge safe";
        badge.textContent = "MAGNET OFF · 안전";
        const msg = xorBase64Decode(pz.encryptedMagnetMsg, code);
        playTone(659, 0.09, "triangle", 0.12);
        setTimeout(() => playTone(988, 0.16, "triangle", 0.12), 100);
        codeOut.className = "emr-out ok";
        codeOut.innerHTML = `
          <div style="font-weight:800;margin-bottom:8px">✅ ${msg}</div>
          <button type="button" class="emr-btn emr-btn-primary" id="mri-goto-exit">2. 비상구 개방 탭으로 이동 ▶</button>
        `;
        document.getElementById("mri-goto-exit").addEventListener("click", () => switchTab("exit"));
      } else {
        playTone(150, 0.22, "sawtooth", 0.11);
        codeOut.className = "emr-out err";
        codeOut.textContent = "승인 거부: 코드가 일치하지 않습니다. 차트 보관함의 MRI 장비 점검 일지를 다시 확인하세요.";
      }
    }
    document.getElementById("mri-code-submit").addEventListener("click", verifyMagnet);
    codeInp.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyMagnet(); });

    const exitOut = document.getElementById("mri-exit-out");
    const exitBtns = [...document.querySelectorAll(".emr-exit-btn")];
    document.getElementById("mri-exit-grid").addEventListener("click", async (e) => {
      const btn = e.target.closest(".emr-exit-btn");
      if (!btn) return;
      const num = btn.dataset.exit;
      const key = `EXIT|${num}`;
      const digest = await sha256Hex(key);
      exitBtns.forEach((b) => b.classList.remove("active-ok", "active-err"));
      exitOut.classList.remove("hidden");

      if (digest === pz.safeExitSha256) {
        if (!magnetOff) {
          btn.classList.add("active-err");
          playTone(140, 0.24, "sawtooth", 0.12);
          exitOut.className = "emr-out warn";
          exitOut.innerHTML = `
            <strong>⚠ [경고: MRI 자석 작동 중 — 검사실 통과 불가]</strong><br/>
            정상 출구 번호를 정확히 찾으셨지만, 강한 자기장이 살아 있어 검사실을 통과할 수 없습니다. 먼저 <strong>[1. 자석 안전 해제]</strong> 탭에서 자석을 안전하게 끄세요.
            <button type="button" class="emr-btn" id="mri-back-magnet" style="margin-top:8px">1. 자석 안전 해제 탭으로 이동</button>
          `;
          document.getElementById("mri-back-magnet").addEventListener("click", () => switchTab("magnet"));
          return;
        }
        btn.classList.add("active-ok");
        const okMsg = xorBase64Decode(pz.encryptedSafeExitMsg, key);
        recordClearStamp("ep07", "true");
        trackEvent("puzzle_solved", { episode: "ep07", puzzle: "ep07_mri_true" });
        playTone(659, 0.09, "triangle", 0.12);
        setTimeout(() => playTone(880, 0.11, "triangle", 0.12), 95);
        setTimeout(() => playTone(1046, 0.18, "triangle", 0.12), 195);

        const now = new Date();
        const serial = `EXL-07-TRUE-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const report = [
          "[EXIT LAB 사건 보고서 #07]",
          "폐쇄된 야간 종합병원: 제4병동 MRI실",
          "🧲 MRI 자석 안전 해제 완료 ████",
          "🚪 지상 비상 계단 직통 출구 개방 성공",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

        exitOut.className = "emr-out ok";
        exitOut.innerHTML = `
          <div style="font-weight:800;margin-bottom:8px">✅ ${okMsg}</div>
          <div class="wordle-box" style="margin-bottom:10px">${report}</div>
          <button type="button" class="emr-btn" id="mri-copy-true" style="margin-bottom:8px">📋 스포일러 없는 사건 보고서 복사</button>
          ${
            trueUrl
              ? `<a class="emr-btn emr-btn-primary" href="${trueUrl}">자석 해제 후 비상문으로 탈출 (트루 엔딩) ▶</a>`
              : `<div style="font-size:11.5px;color:#93c5fd"><em>※ EP.07 유튜브 업로드 후 트루 엔딩 직행 링크가 활성화됩니다.</em></div>`
          }
        `;
        document.getElementById("mri-copy-true").addEventListener("click", async (ev) => {
          try {
            await navigator.clipboard.writeText(report);
            ev.target.textContent = "✅ 복사 완료! 유튜브 댓글에 붙여넣으세요";
          } catch {
            prompt("사건 보고서를 복사해 보세요:", report);
          }
        });
      } else {
        btn.classList.add("active-err");
        playTone(170, 0.18, "sawtooth", 0.1);
        const reasons = {
          "1": "외부 용접 봉쇄 완료 (통과 불가 — 폐쇄 점검표 확인)",
          "2": "신관 공사로 바깥 방화 셔터 완전 차단 (시설팀장 음성 메모 확인)",
          "3": "지하 설비 기계실 막다른 길 (외부 탈출 불가)",
        };
        exitOut.className = "emr-out err";
        exitOut.innerHTML = `<strong>[${num}번 구역 — 탈출 불가]</strong><br/>${reasons[num] || "폐쇄된 구역입니다."}`;
      }
    });

    const hidInp = document.getElementById("mri-hidden-input");
    const hidOut = document.getElementById("mri-hidden-out");
    async function verifyHidden() {
      const code = (hidInp.value || "").replace(/[^0-9]/g, "");
      hidOut.classList.remove("hidden");
      if (code.length !== 4) {
        playTone(170, 0.16, "sawtooth", 0.09);
        hidOut.className = "emr-out err";
        hidOut.textContent = "오류: 비공개 의무기록 코드 4자리를 입력하세요.";
        return;
      }
      if ((await sha256Hex(code)) === pz.hiddenCodeSha256) {
        const memo = xorBase64Decode(pz.encryptedHiddenMemo, code);
        const hiddenVid = pz.encryptedHiddenId ? xorBase64Decode(pz.encryptedHiddenId, code).trim() : "";
        const hiddenUrl = hiddenVid ? `https://youtu.be/${hiddenVid}` : null;
        recordClearStamp("ep07", "hidden");
        trackEvent("puzzle_solved", { episode: "ep07", puzzle: "ep07_mri_hidden" });
        playTone(784, 0.09, "triangle", 0.11);
        setTimeout(() => playTone(1046, 0.12, "triangle", 0.11), 95);
        setTimeout(() => playTone(1318, 0.18, "triangle", 0.11), 195);

        const now = new Date();
        const serial = `EXL-07-S00-${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
        const hReport = [
          "[EXIT LAB 사건 보고서 #07]",
          "폐쇄된 야간 종합병원: 제4병동 MRI실",
          "🧠 SUBJECT #0404 통합 뇌파 기록 해금 (GRADE S+)",
          `인증번호: ${serial} ▶ ${introUrl}`,
        ].join("\n");

        hidOut.className = "emr-out ok";
        hidOut.innerHTML = `
          <div style="font-weight:800;margin-bottom:8px;padding:10px;border:1px dashed #34d399;border-radius:6px">${memo}</div>
          <div class="wordle-box" style="margin-bottom:10px">${hReport}</div>
          <button type="button" class="emr-btn" id="mri-copy-hid" style="margin-bottom:8px">📋 GRADE S+ 사건 보고서 복사</button>
          ${
            hiddenUrl
              ? `<a class="emr-btn emr-btn-primary" href="${hiddenUrl}">비공개 의무기록 재생 (히든 엔딩 직행) ▶</a>`
              : `<div style="font-size:11.5px;color:#a7f3d0"><em>※ EP.07 유튜브 업로드 완료 후 히든 엔딩 비밀 링크가 전용 개방됩니다.</em></div>`
          }
        `;
        document.getElementById("mri-copy-hid").addEventListener("click", async (ev) => {
          try {
            await navigator.clipboard.writeText(hReport);
            ev.target.textContent = "✅ 복사 완료! GRADE S+ 기록을 공유해 보세요";
          } catch {
            prompt("사건 보고서를 복사해 보세요:", hReport);
          }
        });
      } else {
        playTone(150, 0.22, "sawtooth", 0.11);
        hidOut.className = "emr-out err";
        hidOut.textContent = "접근 거부: 유효하지 않은 의무기록 코드입니다. 차트함 옆 문서 파쇄기 틈을 다시 확인하세요.";
      }
    }
    document.getElementById("mri-hidden-submit").addEventListener("click", verifyHidden);
    hidInp.addEventListener("keydown", (e) => { if (e.key === "Enter") verifyHidden(); });
  }

  // Router
  if (terminalId === "ep02_paper") renderUvScanner();
  else if (terminalId === "ep02_panel") renderNumpad();
  else if (terminalId === "ep02_radio") renderRadioTuner();
  else if (terminalId === "ep02_clear") renderClearBadge();
  else if (terminalId === "ep03_tuner") renderElevatorTuner();
  else if (terminalId === "ep03_keypad") renderElevatorKeypad();
  else if (terminalId === "ep03_clear") renderEp03ClearBadge();
  else if (terminalId === "ep04_notebook") renderEp04Notebook();
  else if (terminalId === "ep04_clear") renderEp04ClearBadge();
  else if (terminalId === "ep05_dos") renderEp05Dos();
  else if (terminalId === "ep05_clear") renderEp05ClearBadge();
  else if (terminalId === "ep06_pa") renderEp06Pa();
  else if (terminalId === "ep06_clear") renderEp06ClearBadge();
  else if (terminalId === "ep07_mri") renderEp07Mri();
  else renderHub();
})();
