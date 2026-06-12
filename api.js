fetch("https://api.openweathermap.org/data/2.5/weather?q=Tashkent&appid=b1709d3250ffd281aa04e12d86288986")
    .then(request => request.json())
    .then((data)=>{
        console.log(data);
    })
// ── SUN ARC SVG ────────────────────────────────────────
function buildSunArc(riseTs, setTs, tzOffset) {
  const now = Date.now() / 1000;
  const total = setTs - riseTs;
  const elapsed = Math.max(0, Math.min(total, now - riseTs));
  const pct = elapsed / total;

  const W = 280, H = 90, pad = 20;
  const cx = W / 2, cy = H + 10;
  const rx = (W - pad * 2) / 2, ry = H - 15;

  function pt(p) {
    const ang = Math.PI * p;
    return { x: cx - rx * Math.cos(ang), y: cy - ry * Math.sin(ang) };
  }

  const start = pt(0), end = pt(1), sun = pt(pct);

  const arcPath = `M ${start.x} ${start.y} A ${rx} ${ry} 0 0 1 ${end.x} ${end.y}`;
  const doneArc = pct > 0 ? `M ${start.x} ${start.y} A ${rx} ${ry} 0 0 1 ${sun.x} ${sun.y}` : '';

  // Vaqt mintaqasini to'g'ri hisoblash (UTC vaqtga shahar offsetini qo'shish)
  const riseDate = new Date((riseTs + tzOffset) * 1000);
  const setDate  = new Date((setTs + tzOffset) * 1000);
  const riseStr = `${String(riseDate.getUTCHours()).padStart(2,'0')}:${String(riseDate.getUTCMinutes()).padStart(2,'0')}`;
  const setStr  = `${String(setDate.getUTCHours()).padStart(2,'0')}:${String(setDate.getUTCMinutes()).padStart(2,'0')}`;

  const mins = Math.round(total / 60);
  const h = Math.floor(mins / 60), m = mins % 60;
  const daylen = `Kun davomiyligi: ${h}s ${m}d`;

  return { arcPath, doneArc, sun, W, H, daylen, riseStr, setStr };
}

// ── RENDER SUN ─────────────────────────────────────────
function renderSun(w) {
  const tz = w.timezone;
  const { arcPath, doneArc, sun, W, H, daylen, riseStr, setStr } = buildSunArc(w.sys.sunrise, w.sys.sunset, tz);
  document.getElementById('sunCard').innerHTML = `
    <div class="section-label">Quyosh</div>
    <div class="sun-arc">
      <svg viewBox="0 0 ${W} ${H + 20}" xmlns="http://www.w3.org/2000/svg">
        <path d="${arcPath}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3" stroke-linecap="round"/>
        ${doneArc ? `<path d="${doneArc}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>` : ''}
        <circle cx="${sun.x}" cy="${sun.y}" r="9" fill="#fbbf24" filter="url(#glow)"/>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
      </svg>
    </div>
    <div class="sun-times">
      <div class="sun-time">
        <div style="font-size:1.3rem">🌅</div>
        <div class="val">${riseStr}</div>
        <div class="lbl">Chiqish</div>
      </div>
      <div class="sun-time">
        <div class="lbl" style="font-size:0.7rem;color:var(--text2)">${daylen}</div>
      </div>
      <div class="sun-time">
        <div style="font-size:1.3rem">🌇</div>
        <div class="val">${setStr}</div>
        <div class="lbl">Botishi</div>
      </div>
    </div>
  `;
}