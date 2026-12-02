(() => {
  const CFG = window.EXITLAB_CONFIG;
  const app = document.getElementById("app");
  const params = new URLSearchParams(window.location.search);
  const terminalId = (params.get("id") || "").trim().toLowerCase();
  const endingParam = (params.get("ending") || "true").trim().toLowerCase();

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

  function getYoutubeUrl(nodeKey) {
    const vid = (CFG.youtubeIds && CFG.youtubeIds[nodeKey] || "").trim();
    return vid ? `https://youtu.be/${vid}` : null;
  }

  function renderRedirectCard(container, title, subtitle, nodeKey, label) {
    const url = getYoutubeUrl(nodeKey);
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
      </section>
    `;

    document.getElementById("copy-code-btn").addEventListener("click", async (e) => {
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
  // HUB (No ?id parameter)
  // =========================================================================
  function renderHub() {
    setTheme("horror");
    document.title = "EXIT LAB — EP.02 단말기 허브";
    app.innerHTML = `
      <section class="card">
        <p class="eyebrow">EXIT LAB // FIELD TERMINAL HUB</p>
        <h1>EP.02 막차 이후의 0번 승강장</h1>
        <p class="subtitle">유튜브 영상 설명란 및 고정 댓글에서 연결되는 4종의 인터랙티브 웹 단말기입니다. 아래 항목을 눌러 직접 테스트해 보세요.</p>

        <div class="hub-list">
          <a class="hub-item" href="?id=ep02_paper">
            <div>
              <div class="hub-item-title">1. UV 손전등 문서 스캐너</div>
              <div class="hub-item-sub">N1_A 연결 · 숨겨진 격리 코드(0404) 및 밸브 수칙 해독</div>
            </div>
            <span class="hub-tag">UV</span>
          </a>
          <a class="hub-item" href="?id=ep02_panel">
            <div>
              <div class="hub-item-title">2. 상단 점검 커버 4자리 키패드</div>
              <div class="hub-item-sub">N2_A1_LOCK 연결 · 정답 0404 입력 시 N2_A1 자동 이동</div>
            </div>
            <span class="hub-tag">NUMPAD</span>
          </a>
          <a class="hub-item" href="?id=ep02_radio">
            <div>
              <div class="hub-item-title">3. 기관실 무전기 주파수 다이얼</div>
              <div class="hub-item-sub">N3_GATE 연결 · 104.4 MHz 동조 시 N3_SECRET 자동 이동</div>
            </div>
            <span class="hub-tag">TUNER</span>
          </a>
          <a class="hub-item" href="?id=ep02_clear&ending=true">
            <div>
              <div class="hub-item-title">4-A. 트루 엔딩 클리어 인증서</div>
              <div class="hub-item-sub">N3_TRUE 연결 · SUBJECT #0404 인증서 & 댓글 코드 복사</div>
            </div>
            <span class="hub-tag">TRUE</span>
          </a>
          <a class="hub-item" href="?id=ep02_clear&ending=secret">
            <div>
              <div class="hub-item-title">4-B. 히든 엔딩 클리어 인증서</div>
              <div class="hub-item-sub">N3_SECRET 연결 · GRADE S+ 골드 인증서 발급</div>
            </div>
            <span class="hub-tag">HIDDEN</span>
          </a>
        </div>
      </section>
    `;
  }

  // Router
  if (terminalId === "ep02_paper") renderUvScanner();
  else if (terminalId === "ep02_panel") renderNumpad();
  else if (terminalId === "ep02_radio") renderRadioTuner();
  else if (terminalId === "ep02_clear") renderClearBadge();
  else renderHub();
})();
