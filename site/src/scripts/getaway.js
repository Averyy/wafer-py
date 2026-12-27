(() => {
  const frame = document.querySelector(".closeup");
  if (!frame) return;

  const stage = frame.querySelector(".getaway");
  let west = stage.querySelector(".west");
  let east = stage.querySelector(".east");
  const canvas = stage.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingQuality = "medium";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const layers = [...stage.querySelectorAll("[data-depth]")].map((node) => [node, Number(node.dataset.depth), Number(node.dataset.drift ?? 0)]);
  const pictures = [...stage.querySelectorAll("img")];
  const wafer = new Image();
  let flyer;

  const rad = Math.PI / 180;
  const cycle = 16;
  const wave = (t, period) => Math.sin(t * 2 * Math.PI / period);

  function ease(t, start, end) {
    const u = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return u * u * (3 - 2 * u);
  }

  function pulse(t, start, rise, fall, end) {
    return ease(t, start, rise) * (1 - ease(t, fall, end));
  }

  function eye(x, y, angle, width, open) {
    if (!open) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * rad);
    ctx.translate(0, 5 * (1 - open));
    ctx.scale(1, open);
    ctx.beginPath();
    ctx.moveTo(-width, 0);
    ctx.lineTo(width, 0);
    ctx.bezierCurveTo(width - 8, 15, 9 - width, 16, -width, 0);
    ctx.fillStyle = "#fff8e8";
    ctx.fill();
    ctx.restore();
  }

  function trail(x, y, width, slope, weight) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(slope * rad);
    ctx.scale(width, weight);
    ctx.fillStyle = shadow;
    ctx.fill(cut);
    ctx.translate(0, -0.26);
    ctx.fillStyle = gold;
    ctx.fill(cut);
    ctx.restore();
  }

  const cut = new Path2D("M0 0 .09 -1 1 0 .08 .14Z");
  const shadow = ctx.createLinearGradient(0, 0, 1, 0);
  shadow.addColorStop(0, "#b4610300");
  shadow.addColorStop(.24, "#6b2b02");
  shadow.addColorStop(.65, "#140801");
  shadow.addColorStop(1, "#14080100");
  const gold = ctx.createLinearGradient(0, 0, 1, 0);
  gold.addColorStop(0, "#ffdc6a00");
  gold.addColorStop(.16, "#ffe58a");
  gold.addColorStop(.6, "#ffe480");
  gold.addColorStop(1, "#ffae3100");

  const top = new Path2D("M798 384 1079 292 1154 346 873 438Z");
  const star = new Path2D("M-1 0 Q-.08 -.04 0 -1 Q.08 -.04 1 0 Q.08 .04 0 1 Q-.08 .04 -1 0");
  const flash = ctx.createLinearGradient(-80, 0, 80, 0);
  flash.addColorStop(0, "#ffefa100");
  flash.addColorStop(.53, "#fff4a8b0");
  flash.addColorStop(.64, "#fffdebdd");
  flash.addColorStop(.68, "#fff5b833");
  flash.addColorStop(1, "#fff5b800");

  function glint(t) {
    if (t < 2.32 || t > 3.7) return;
    ctx.save();
    ctx.clip(top);
    ctx.translate(1290 - 655 * ease(t, 2.32, 3.36), 363);
    ctx.rotate(.45);
    ctx.fillStyle = flash;
    ctx.fillRect(-81, -280, 162, 560);
    ctx.restore();
    const spark = pulse(t, 2.86, 3.09, 3.09, 3.7);
    ctx.save();
    ctx.translate(799, 384);
    ctx.rotate(.31 * (t - 3.09));
    ctx.scale(31 * spark, 40 * spark);
    ctx.fillStyle = "#fffde5";
    ctx.fill(star);
    ctx.restore();
  }

  let time = 0;
  let winkAt = -1;

  function paint() {
    const t = time % cycle;
    const drift = pulse(t, 0, 1.25, cycle - 1.25, cycle);
    const hunt = pulse(t, .12, 2.54, 2.54, 5.4);
    const chase = pulse(t, .56, 2.85, 2.85, 5.1);
    const left = 42 - hunt * 19 + drift * 1.6 * wave(t, 8);
    const right = 142 + chase * 27 - drift * 1.8 * wave(t, 6);
    west.style.transform = `rotate(${left}deg) translate(1.75%, -50%)`;
    east.style.transform = `rotate(${right}deg) translate(1.117%, -50%)`;

    const crouch = pulse(t, 1.15, 1.82, 1.82, 2.19);
    const leap = pulse(t, 1.86, 2.54, 2.54, 4.58);
    const bank = pulse(t, 1.76, 2.23, 2.23, 3.45);
    const rebound = pulse(t, 3.02, 4.16, 4.16, 5.45);
    const x = 11 * crouch - 53 * leap + 5 * rebound + 3 * drift * wave(t, 5);
    const y = 10 * crouch - 46 * leap + 7 * rebound + 5 * drift * wave(t, 4);
    const angle = -2.5 * crouch + 5.3 * bank - rebound + .55 * drift * wave(t, 5);
    const dash = pulse(t, 1.84, 2.36, 2.36, 3.1);
    const blink = pulse(t, .72, .81, .85, .97)
      + pulse(t, 7.2, 7.3, 7.34, 7.47)
      + pulse(t, 12.8, 12.9, 12.94, 13.06);
    const wink = Math.max(pulse(t, 3.68, 3.8, 3.97, 4.15), pulse(time - winkAt, 0, .1, .28, .42));
    const open = 1 - blink - .48 * pulse(t, 1.28, 1.78, 2.06, 2.44);

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.translate(-644, -168);
    ctx.clearRect(644, 168, 896, 448);
    ctx.save();
    ctx.translate(970 + x, 415 + y);
    ctx.rotate(angle * rad);
    ctx.translate(-970, -415);

    const wake = 1 + .56 * dash - .15 * crouch;
    trail(1166, 393, (155 + 12 * drift * wave(t, 1.9)) * wake, -8 + 8 * dash, 4.5);
    trail(1170, 420, (211 + 15 * drift * wave(t, 2.4)) * wake, -10 + 8 * dash, 6);
    trail(1153, 447, (176 - 12 * drift * wave(t, 1.6)) * wake, -13 + 8 * dash, 4.5);
    ctx.drawImage(flyer, 780, 284, 384, 264);
    eye(853, 446, 36, 17, open);
    eye(920, 443.5, -22, 21, open * (1 - wink));
    glint(t);
    ctx.restore();
  }

  let unit = 0;
  let arrival = 0;

  function camera() {
    const t = time % cycle;
    const follow = pulse(t, 1.9, 3.1, 3.1, 6);
    const sway = wave(t, cycle);
    const x = .3 * sway + .7 * follow;
    const y = 1 - arrival * (1 - .55 * follow);
    for (const [node, depth, drift] of layers) {
      const right = (80 * depth * x + drift * sway) * unit;
      const down = 48 * depth * y * unit;
      node.style.translate = `${right.toFixed(2)}px ${down.toFixed(2)}px`;
    }
  }

  let ready = false;
  let loading = false;
  let request = 0;
  let last = 0;
  let next = 0;

  function tick(now) {
    request = requestAnimationFrame(tick);
    time += Math.max(0, Math.min((now - last) / 1000, .05));
    last = now;
    camera();
    const t = time % cycle;
    const fast = t < 5.5 || (t > 7.1 && t < 7.5) || (t > 12.7 && t < 13.1) || time - winkAt < .45;
    if (!fast && now < next - 1) return;
    paint();
    next = fast ? now : Math.max(next + 1000 / 30, now);
  }

  function pause() {
    cancelAnimationFrame(request);
    request = 0;
  }

  function sync() {
    const rect = frame.getBoundingClientRect();
    const visible = Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top);
    const seen = innerHeight - rect.top;
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    unit = stage.offsetWidth / 3924;
    arrival = calm.matches ? 1 : Math.min(1, Math.max(0, seen / Math.max(1, seen + left)));
    if (!ready) {
      if (scrollY > 0 || rect.top < innerHeight) prepare();
      return camera();
    }
    if (document.hidden) return pause();
    if (calm.matches || visible <= 0) {
      pause();
      if (time) {
        time = 0;
        winkAt = -1;
        paint();
      }
    } else if (!request && (time || visible >= .62 * Math.min(rect.height, innerHeight))) {
      last = next = performance.now();
      request = requestAnimationFrame(tick);
    }
    if (!request) camera();
  }

  const strip = 128;
  let moved = 0;
  let detail = 0;
  let drawing = false;
  let turn = 0;

  async function pageRests() {
    if (performance.now() - turn < 8) return;
    do turn = await new Promise(requestAnimationFrame);
    while (performance.now() - moved < 150);
  }

  async function flatten(picture, scale) {
    const sheet = document.createElement("canvas");
    const width = sheet.width = Math.round(picture.naturalWidth * scale);
    const height = sheet.height = Math.round(picture.naturalHeight * scale);
    const ink = sheet.getContext("2d", { willReadFrequently: false });
    for (let y = 0; y < height; y += strip) {
      await pageRests();
      ink.save();
      ink.beginPath();
      ink.rect(0, y, width, strip);
      ink.clip();
      ink.drawImage(picture, 0, 0, width, height);
      ink.restore();
      ink.getImageData(0, y, 1, 1);
    }
    return sheet;
  }

  function appear(node) {
    const rect = frame.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0) node.animate({ opacity: [0, 1] }, { duration: 1100, easing: "ease-in-out" });
  }

  async function draw() {
    if (drawing) return;
    drawing = true;
    try {
      for (;;) {
        const scale = Math.min(1.3, stage.offsetWidth * devicePixelRatio / 3924);
        if (scale <= detail * 1.2) break;
        const drawn = layers.filter(([node]) => node !== canvas);
        for (const [n, layer] of drawn.entries()) {
          await pictures[n].decode();
          const sheet = await flatten(pictures[n], scale);
          const node = layer[0];
          sheet.className = node.className;
          sheet.style.cssText = node.style.cssText;
          sheet.dataset.depth = node.dataset.depth;
          node.replaceWith(sheet);
          layer[0] = sheet;
          if (node === west) west = sheet;
          if (node === east) east = sheet;
          camera();
          if (!ready) appear(sheet);
        }
        detail = scale;
      }
    } finally {
      drawing = false;
    }
  }

  async function prepare() {
    if (loading) return;
    loading = true;
    try {
      wafer.src = canvas.dataset.art;
      for (const picture of pictures) picture.loading = "eager";
      await wafer.decode();
      flyer = await flatten(wafer, 1);
      paint();
      appear(canvas);
      await draw();
      ready = true;
      sync();
    } finally {
      frame.classList.remove("waiting");
    }
  }

  function wink() {
    if (request && time - winkAt > .42) winkAt = time;
  }

  frame.classList.add("waiting");
  frame.addEventListener("click", wink);
  document.addEventListener("wafer:wink", wink);
  document.addEventListener("visibilitychange", sync);
  addEventListener("scroll", () => {
    moved = performance.now();
    sync();
  }, { passive: true });
  addEventListener("resize", () => {
    sync();
    if (ready) draw();
  });
  calm.addEventListener("change", sync);
  sync();
})();
