const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const find = (query) => document.querySelector(query);

const eyes = [...document.querySelectorAll(".eyes")];
const middle = find(".track.middle .eyes");
const bottom = find(".track.bottom .eyes");
const cover = find(".track.top .sheetbox");
const tray = find(".track.middle .sheetbox");
const base = find(".track.bottom .sheetbox");
const dusk = find(".dusk");
const portrait = find(".portrait");

let frame = 0;
let last = 0;
let gap = 0;
let speed = 0;
let push = 0;
let place = scrollY;

function step(now) {
  const time = clamp((now - last) / 1000, 0.001, 0.034);
  last = now;
  push *= Math.exp(-time / 0.11);
  speed += ((push - gap) * 170 - speed * 21) * time;
  gap += speed * time;
  const settled = Math.abs(gap) < 0.002 && Math.abs(speed) < 0.01 && push < 0.002;
  if (settled) gap = speed = push = 0;
  cover.style.transform = `translateY(${(-6.5 * gap).toFixed(3)}%)`;
  base.style.transform = `translateY(${(6.5 * gap).toFixed(3)}%)`;
  frame = settled ? 0 : requestAnimationFrame(step);
}

function wake() {
  if (calm.matches || frame) return;
  last = performance.now() - 16;
  frame = requestAnimationFrame(step);
}

let low = false;
let reopen;

function seat(next) {
  if (next === low) return;
  low = next;
  clearTimeout(reopen);
  (low ? middle : bottom).classList.add("shut");
  const open = () => (low ? bottom : middle).classList.remove("shut");
  if (calm.matches) open();
  else reopen = setTimeout(open, 150);
}

function settle() {
  const above = tray.parentElement.getBoundingClientRect();
  const apart = (base.parentElement.getBoundingClientRect().top - above.top) / above.height;
  const dark = clamp((apart - 0.26) / 0.16, 0, 1);
  dusk.style.opacity = dark * dark * (3 - 2 * dark);
  seat(apart > 0.4);
}

addEventListener(
  "scroll",
  () => {
    if (!calm.matches) push = clamp(push + Math.abs(scrollY - place) / 500, 0, 1);
    place = scrollY;
    settle();
    wake();
  },
  { passive: true },
);
addEventListener("resize", settle);
settle();

let attempt = [];

function expression(name, duration) {
  if (calm.matches || document.hidden) return;
  for (const svg of eyes) svg.classList.add(name);
  setTimeout(() => {
    for (const svg of eyes) svg.classList.remove(name);
  }, duration);
}

function blinking() {
  if (!attempt.length) expression("blinking", 115);
  setTimeout(blinking, 3300 + Math.random() * 4000);
}
setTimeout(blinking, 4200);

function wink() {
  expression("winking", 310);
  document.dispatchEvent(new Event("wafer:wink"));
}

const lift = [
  [0, 0, 0, 0],
  [.17, .12, .48, -.18],
  [.30, -.42, -1.1, .85],
  [.4, .08, -.18, -.18],
  [.53, -.68, -2.2, 1.45],
  [.62, -.38, -1.6, 1],
  [.73, .17, .64, -.32],
  [.82, -.05, -.38, .18],
  [1, 0, 0, 0],
];
const tug = [
  [0, 0, 0, 0],
  [.16, .56, -.15, -.22],
  [.265, -1.6, .45, .55],
  [.385, -.42, .04, -.35],
  [.49, -2.85, .8, .72],
  [.59, -2.5, .7, .35],
  [.70, .42, -.13, -.25],
  [.8, -.16, .05, .1],
  [.95, 0, 0, 0],
  [1, 0, 0, 0],
];
const brace = [
  [0, 0, 0, 0],
  [.18, -.1, -.12, 0],
  [.31, .28, .1, -.14],
  [.42, 0, 0, .08],
  [.56, .4, .2, -.22],
  [.74, -.16, .32, .14],
  [.86, .06, -.06, 0],
  [1, 0, 0, 0],
];

function play(part, moves) {
  return part.animate(
    moves.map(([offset, x, y, turn]) => ({
      offset,
      transform: `translate(${x}%, ${y}%) rotate(${turn}deg)`,
      easing: "cubic-bezier(.38,0,.25,1)",
    })),
    { duration: 1440, composite: "add" },
  );
}

function visible(part) {
  const rect = part.getBoundingClientRect();
  return rect.height && rect.top >= -1 && rect.bottom <= innerHeight + 1;
}

function escape() {
  if (calm.matches || document.hidden || attempt.length) return;
  if (visible(portrait)) {
    attempt = [play(find(".portrait .cover"), lift), play(find(".portrait .tray"), tug), play(find(".portrait .base"), brace)];
  } else if (visible(base)) {
    attempt = [play(base, low ? tug : brace)];
    if (!low) attempt.push(play(tray, tug), play(cover, lift));
  } else {
    return;
  }
  expression("squinting", 540);
  setTimeout(() => expression("blinking", 116), 985);
  attempt[0].onfinish = () => { attempt = []; };
}

function escaping() {
  if (!frame) escape();
  setTimeout(escaping, 16000 + Math.random() * 9000);
}
setTimeout(escaping, 14000);

calm.addEventListener("change", () => {
  if (!calm.matches) return;
  for (const motion of attempt) motion.cancel();
  attempt = [];
  cancelAnimationFrame(frame);
  frame = gap = speed = push = 0;
  cover.style.transform = base.style.transform = "";
  clearTimeout(reopen);
  for (const svg of eyes) svg.classList.remove("squinting", "blinking", "winking");
  (low ? bottom : middle).classList.remove("shut");
});

for (const pin of document.querySelectorAll(".pin, .portrait")) {
  pin.addEventListener("click", () => {
    if (calm.matches) return;
    push = 1;
    wink();
    wake();
  });
}

function put(text) {
  if (navigator.clipboard && isSecureContext) return navigator.clipboard.writeText(text);
  const field = document.createElement("textarea");
  field.value = text;
  field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0";
  document.body.append(field);
  field.select();
  const done = document.execCommand("copy");
  field.remove();
  return done ? Promise.resolve() : Promise.reject(new Error("copy refused"));
}

for (const button of document.querySelectorAll("[data-copy]")) {
  const label = button.querySelector("span");
  let timer = 0;
  button.addEventListener("click", async () => {
    clearTimeout(timer);
    const keyed = button.matches(":focus-visible");
    try {
      await put(button.dataset.copy);
      button.classList.add("copied");
      label.textContent = "Copied";
      wink();
    } catch {
      button.classList.remove("copied");
      label.textContent = "Select it";
      getSelection().selectAllChildren(button.previousElementSibling);
    }
    if (keyed) button.focus({ preventScroll: true });
    timer = setTimeout(() => {
      button.classList.remove("copied");
      label.textContent = "Copy";
    }, 1800);
  });
}

if (!calm.matches && scrollY < 40) {
  gap = push = 1;
  wake();
}
