const T = THREE;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 1, 0.04, 60),
  gold = 0xffbf57,
  rose = 0xff5484,
  cream = 0xffeed0,
  navy = 0x28204d;
let renderer;
function group(parent, x, y, z) {
  let o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 12, 9),
  materials = {};
function mesh(p, g, c, x, y, z, w = 1, h = 1, d = 1) {
  let m = new T.Mesh(
    g,
    typeof c === "object"
      ? c
      : (materials[c] ??= new T.MeshStandardMaterial({
          color: c,
          flatShading: true,
        })),
  );
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  p.add(m);
  return m;
}
const B = (p, c, ...a) => mesh(p, cube, c, ...a),
  S = (p, c, x, y, z, r, h = r, d = r) => mesh(p, sphere, c, x, y, z, r, h, d),
  C = (p, c, x, y, z, r, h, t = r) =>
    mesh(p, new T.CylinderGeometry(t, r, h, 24), c, x, y, z);
const glow = new T.MeshBasicMaterial({ color: 0xffeda3 }),
  flames = [],
  people = [],
  bits = [];
function art(words, i) {
  let canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = words ? 180 : 768;
  let ctx = canvas.getContext("2d"),
    g = ctx.createLinearGradient(0, 0, 0, 768);
  g.addColorStop(0, ["#48528f", "#782e76", "#397a93"][i % 3]);
  g.addColorStop(1, "#ffbe91");
  ctx.fillStyle = words ? "#831e50" : g;
  ctx.fillRect(0, 0, 1024, 768);
  ctx.fillStyle = "#ffebba";
  ctx.textAlign = "center";
  if (words) {
    ctx.font = "bold 83px Georgia";
    ctx.fillText(words, 512, 116, 974);
  } else {
    ctx.beginPath();
    ctx.arc(200 + i * 85, 300, 112, 0, 7);
    ctx.fill();
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = ["#915387", "#543e78", "#2a2857"][k];
      ctx.beginPath();
      ctx.moveTo(0, 768);
      for (let x = 0; x <= 1024; x += 128)
        ctx.lineTo(x, 395 + k * 110 + 115 * Math.sin(x * 0.008 + i + k));
      ctx.lineTo(1024, 768);
      ctx.fill();
    }
  }
  let map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map });
}
function build() {
  scene.background = new T.Color(navy);
  scene.add(new T.HemisphereLight(0xfff2e3, 0xfbafdb, 1.75));
  let sun = new T.DirectionalLight(0xffeed3, 1.6);
  sun.position.set(4, 9, 5);
  scene.add(sun);
  for (let z = -17; z <= 11; z += 2)
    for (let x = -5; x <= 5; x += 2)
      B(scene, (x + z) % 4 ? 0xbba2ae : 0xdac8c5, x, -0.11, z, 2, 0.2, 2);
  B(scene, navy, 0, 6, -3, 12, 0.2, 30);
  B(scene, 0x603553, 0, 3, -18, 12, 6, 0.2);
  B(scene, navy, 0, 3, 12, 12, 6, 0.2);
  B(scene, 0xa61439, 0, 0.01, 2, 3.6, 0.035, 20);
  for (let s of [-1, 1]) {
    B(scene, gold, 1.68 * s, 0.033, 2, 0.05, 0.01, 20);
    B(scene, 0x543355, 6 * s, 3, -3, 0.2, 6, 30);
    B(scene, 0x503353, 4 * s, 3, -5, 4, 6, 0.25);
    for (let y of [0.2, 1, 5.5]) {
      B(scene, gold, 5.88 * s, y, -3, 0.1, 0.08, 30);
      B(scene, gold, 4 * s, y, -4.85, 4, 0.08, 0.1);
    }
    for (let i = 0; i < 4; i++) {
      let p = group(scene, s * 5.82, 2.7, 9 - i * 4);
      p.rotation.y = (-s * Math.PI) / 2;
      B(p, gold, 0, 0, 0, 3, 2.35, 0.14);
      B(p, cream, 0, 0, 0.08, 2.84, 2.19, 0.05);
      B(p, art("", i + (s + 1) * 2), 0, 0, 0.12, 2.56, 1.92, 0.04);
      B(p, gold, 0, -1.4, 0, 0.86, 0.16, 0.16);
      B(p, glow, 0, 1.49, 0.25, 1.4, 0.09, 0.17);
    }
    for (let z of [-5, -1, 3, 7, 11]) {
      let x = s * (z === -5 ? 2.14 : 5.58);
      C(scene, cream, x, 2.85, z, 0.23, 5.7);
      for (let y of [0.28, 5.33]) C(scene, gold, x, y, z, 0.35, 0.29);
    }
    for (let i = 0; i < 14; i++) {
      let x = s * (3 + Math.random() * 2.5),
        z = -17 + Math.random() * 8,
        y = 2 + Math.random() * 2.7;
      S(scene, [rose, gold, 0xca8bff, cream][i % 4], x, y, z, 0.32, 0.43);
      C(scene, cream, x, y - 1, z, 0.009, 1.85);
    }
  }
  B(scene, navy, 0, 5, -5, 4, 2, 0.3);
  B(scene, art("Birthday Room", 0), 0, 4.55, -4.82, 3.9, 0.7, 0.1);
  for (let z of [-17, -13, -9, -3, 2, 7])
    for (let i = -15; i <= 15; i++)
      S(scene, glow, i * 0.38, 4.94 + 0.004 * i * i, z, 0.057);
  B(scene, gold, 0, 3.45, -17.78, 8.2, 1.56, 0.1);
  B(scene, art("Happy Birthday Najreen", 0), 0, 3.45, -17.7, 8, 1.4, 0.1);
  let cake = group(scene, 0, 0, -13.5);
  C(cake, 0x982753, 0, 0.04, 0, 4, 0.06);
  C(cake, gold, 0, 0.46, 0, 0.69, 0.86, 0.32);
  C(cake, cream, 0, 0.91, 0, 1.36, 0.15);
  for (let k = 0; k < 2; k++) {
    let r = 1 - k * 0.34,
      y = 1.22 + k * 0.48;
    C(cake, k ? rose : 0xff97ad, 0, y, 0, r, 0.48);
    C(cake, cream, 0, y + 0.21, 0, r + 0.02, 0.1);
    for (let i = 0; i < 22; i++)
      S(
        cake,
        cream,
        r * Math.cos(i * 0.286),
        y + 0.17,
        r * Math.sin(i * 0.286),
        0.09,
        0.13,
      );
  }
  for (let i = -2; i <= 2; i++) {
    C(cake, gold, i * 0.23, 2.14, 0, 0.042, 0.39);
    flames.push(S(cake, glow, i * 0.23, 2.43, 0, 0.063, 0.14));
  }
  let light = new T.PointLight(0xff9966, 12, 8);
  light.position.set(0, 2.6, -13);
  scene.add(light);
  flames.push(light);
  for (let i = 0; i < 2; i++) avatar(i);
}
function avatar(i) {
  let root = group(scene, i ? 0.64 : -0.64, 0, 6),
    a = group(root, 0, 0, 0),
    skin = 0xffbf93,
    hair = i ? 0x692739 : 0xe1e5fa,
    dress = i ? rose : navy,
    arms = [],
    legs = [];
  B(a, dress, 0, 0.86, 0, 0.57, 0.69, 0.37);
  B(a, gold, 0, 0.76, 0, 0.59, 0.065, 0.39);
  if (i) {
    C(a, dress, 0, 0.59, 0, 0.47, 0.4, 0.28);
    B(a, hair, 0, 1.34, -0.26, 0.81, 0.94, 0.24);
  }
  B(a, skin, 0, 1.52, 0, 0.75, 0.65, 0.61);
  B(a, hair, 0, 1.87, 0, 0.86, 0.26, 0.74);
  B(a, hair, 0, 1.62, -0.21, 0.84, 0.52, 0.3);
  for (let n = -2; n <= 2; n++)
    B(a, hair, n * 0.15, 1.83, 0.31, 0.19, 0.27, 0.18).rotation.z = 0.42;
  for (let s of [-1, 1]) {
    let arm = group(a, 0.375 * s, 1.11, 0),
      leg = group(a, 0.155 * s, 0.58, 0);
    arms.push(arm);
    legs.push(leg);
    B(arm, dress, 0, -0.2, 0, 0.17, 0.46, 0.24);
    B(arm, skin, 0, -0.48, 0, 0.16, 0.17, 0.18);
    B(leg, i ? cream : navy, 0, -0.27, 0, 0.21, 0.5, 0.25);
    B(leg, navy, 0, -0.49, 0.043, 0.25, 0.17, 0.36);
    if (i) {
      C(a, 0xcf602c, s * 0.3, 2.1, 0, 0.17, 0.4, 0);
      B(a, navy, s * 0.16, 1.52, 0.315, 0.065, 0.104, 0.04);
      B(a, rose, s * 0.25, 1.42, 0.313, 0.1, 0.04, 0.02);
    } else {
      B(a, gold, s * 0.18, 1.53, 0.334, 0.34, 0.21, 0.07);
      B(a, 0x352538, s * 0.18, 1.53, 0.38, 0.27, 0.15, 0.03);
    }
  }
  B(a, 0xad4554, 0, 1.35, 0.32, 0.12, 0.035, 0.02);
  S(root, 0x67132e, 0, 0.044, 0, 0.45, 0.012, 0.32);
  let tag = document.createElement("div");
  tag.className = "tag";
  $("hud").append(tag);
  tag.textContent = i ? "Najreen" : "Najre";
  people.push({
    root,
    a,
    arms,
    legs,
    tag,
    name: tag.textContent,
    angle: Math.PI,
  });
}
let role = 0,
  celebrated = false,
  dance = 0;
function celebrate() {
  if (celebrated) return;
  celebrated = true;
  dance = 8;
  flames.forEach((f) => (f.visible = false));
  people.forEach((p, i) => {
    p.root.position.set(i ? 1.35 : -1.35, 0, -11.6);
    p.angle = 0;
    p.walk = false;
  });
  yaw = 0;
  pitch = 0.19;
  for (let j = 0; j < 150; j++) {
    let b = B(
      scene,
      [rose, gold, 0x69efff, cream][j % 4],
      0,
      2,
      -13,
      0.1,
      0.17,
      0.02,
    );
    b.v = new T.Vector3(
      Math.random() * 8 - 4,
      3 + Math.random() * 6,
      Math.random() * 6 - 2,
    );
    bits.push(b);
  }
  note("Happy Birthday Najreen! 🎉");
}
$("cut").onclick = () => {
  pendingCut = true;
  send({ type: "cut" });
  remote = null;
  celebrate();
};
let unread = 0;
function appendLine(element) {
  const list = $("historyList");
  list.append(element);
  list.scrollTop = list.scrollHeight;
}
function systemLine(text) {
  const row = document.createElement("div");
  row.className = "event";
  row.textContent = text;
  appendLine(row);
}
function message(i, text) {
  const mine = i === role,
    p = people[i],
    row = document.createElement("div"),
    name = document.createElement("strong");
  row.className = mine ? "line mine" : "line";
  name.textContent = p.name;
  row.append(name, text);
  appendLine(row);
  let speech = p.tag.querySelector(".speech");
  if (!speech) {
    speech = document.createElement("span");
    speech.className = "speech";
    p.tag.append(speech);
  }
  speech.textContent = text.length > 44 ? text.slice(0, 43) + "…" : text;
  clearTimeout(p.timer);
  p.timer = setTimeout(() => speech.remove(), 4500);
  if (!mine && $("panel").hidden) {
    $("badge").hidden = false;
    $("badge").textContent = ++unread;
  }
}
function toggleChat(open) {
  keys.clear();
  $("panel").hidden = !open;
  $("chat").setAttribute("aria-expanded", String(open));
  if (open) {
    unread = 0;
    $("badge").hidden = true;
    $("badge").textContent = "";
    fit();
    $("msg").focus({ preventScroll: true });
  } else $("msg").blur();
}
$("chat").onclick = () => toggleChat($("panel").hidden);
$("closeChat").onclick = () => toggleChat(false);
$("sendBtn").onmousedown = (e) => e.preventDefault();
$("box").onsubmit = (e) => {
  e.preventDefault();
  const text = $("msg").value.trim();
  if (text) {
    if (duo && send({ type: "chat", text })) {
      message(role, text);
      $("msg").value = "";
    } else systemLine("Partner offline • Message nahi gaya");
  }
  $("msg").focus({ preventScroll: true });
};
const keys = new Set(),
  pad = $("pad");
let jx = 0,
  jz = 0,
  yaw = 0,
  pitch = 0.28;
onkeydown = (e) => {
  if (!$("panel").hidden) {
    if (e.key === "Escape") toggleChat(false);
    return;
  }
  keys.add(e.code);
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => keys.clear();
function joystick(e) {
  let r = pad.getBoundingClientRect(),
    x = e.clientX - r.left - 55,
    z = e.clientY - r.top - 55,
    m = Math.max(34, Math.hypot(x, z));
  jx = x / m;
  jz = z / m;
  $("knob").style.transform = "translate(" + jx * 34 + "px," + jz * 34 + "px)";
}
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  joystick(e);
};
pad.onpointermove = (e) => {
  if (pad.hasPointerCapture(e.pointerId)) joystick(e);
};
pad.onlostpointercapture = () => {
  jx = jz = 0;
  $("knob").style.transform = "";
};
function valid(x, z) {
  return (
    Math.abs(x) < 5.25 &&
    z < 11.25 &&
    z > -17.25 &&
    (Math.abs(z + 5) > 0.64 || Math.abs(x) < 1.62) &&
    Math.hypot(x, z + 13.5) > 1.7
  );
}
function move(p, x, z, dt) {
  let v = p.root.position,
    m = Math.hypot(x, z);
  p.walk = m > 0.05;
  if (!p.walk) return;
  p.angle = Math.atan2(x, z);
  let speed = (dt * 3.6) / Math.max(1, m);
  if (valid(v.x + x * speed, v.z)) v.x += x * speed;
  if (valid(v.x, v.z + z * speed)) v.z += z * speed;
}
let last = 0;
function frame(ms) {
  let dt = Math.min(0.06, (ms - last) / 1000),
    t = ms / 1000;
  const elapsed = (ms - last) / 1000;
  last = ms;
  dance = Math.max(0, dance - elapsed);
  let me = people[role],
    v = me.root.position,
    other = people[1 - role],
    u = other.root.position;
  let x = jx + keys.has("KeyD") - keys.has("KeyA"),
    z = jz + keys.has("KeyS") - keys.has("KeyW"),
    s = Math.sin(yaw),
    c = Math.cos(yaw);
  if (!dance) {
    move(me, x * c + z * s, z * c - x * s, dt);
    interpolate(other, dt);
  }
  $("cut").hidden = v.z > -6 || celebrated;
  cam.fov = dance
    ? Math.max(
        60,
        Math.min(102, (2 * Math.atan(0.57 / cam.aspect) * 180) / Math.PI),
      )
    : 60;
  cam.updateProjectionMatrix();
  let target = dance
    ? new T.Vector3(0, 1.6, -12.7)
    : v.clone().add(new T.Vector3(0, 1.38, 0));
  let dist = dance ? Math.max(5, 2.65 / cam.aspect) : 4.3;
  for (let d = 0.15; d < dist; d += 0.1) {
    let a = target.x + s * d,
      b = target.z + c * d;
    if (
      Math.abs(a) > 5.7 ||
      b > 11.7 ||
      b < -17.65 ||
      (Math.abs(b + 5) < 0.32 && Math.abs(a) > 1.78)
    ) {
      dist = d - 0.1;
      break;
    }
  }
  cam.position
    .copy(target)
    .add(new T.Vector3(s * dist, dist * pitch, c * dist));
  cam.lookAt(target);
  cam.updateMatrixWorld();
  people.forEach((p, i) => {
    let beat = Math.sin(t * 9 + i),
      k = dance ? beat : p.walk ? beat * 0.6 : 0;
    p.a.rotation.y = p.angle + (dance ? beat * 0.5 : 0);
    p.a.position.y = dance ? Math.abs(beat) * 0.33 : Math.abs(k) * 0.08;
    p.arms.forEach((a, j) => {
      a.rotation.z = dance ? (j ? 1 : -1) * (2 + beat * 0.6) : 0;
      a.rotation.x = k * (j ? 1 : -1);
      p.legs[j].rotation.x = -a.rotation.x;
    });
    let q = p.root.position.clone();
    q.y = 2.52 + p.a.position.y;
    q.project(cam);
    p.tag.hidden =
      !p.root.visible ||
      q.z > 1 ||
      q.z < -1 ||
      Math.abs(q.x) > 1 ||
      ((v.z + 5) * (p.root.position.z + 5) < 0 &&
        Math.abs(p.root.position.x) > 2);
    p.tag.style.left = ((q.x + 1) * innerWidth) / 2 + "px";
    const y = ((1 - q.y) * innerHeight) / 2;
    p.tag.style.top =
      (p.tag.firstElementChild
        ? Math.max(
            y,
            60 +
              p.tag.firstElementChild.offsetHeight +
              (innerHeight > 500 ? 32 : 0),
          )
        : y) + "px";
  });
  for (let b of bits) {
    b.position.addScaledVector(b.v, dt);
    b.v.y -= 8 * dt;
    b.rotation.x += dt * 8;
    b.rotation.z += dt * 3;
    if (b.position.y < 0) scene.remove(b);
  }
  if (!dance && bits.length) {
    scene.remove(...bits);
    bits.length = 0;
  }
  flames.at(-1).intensity = 12 + Math.sin(t * 14) * 2;
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
function startMuseum(ws, first) {
  try {
    renderer = new T.WebGLRenderer({ antialias: true });
  } catch {
    ws?.close();
    return note("WebGL unavailable • Chrome mein try karo");
  }
  let el = renderer.domElement;
  document.body.append(el);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  onresize = () => {
    renderer.setSize(innerWidth, innerHeight);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
  };
  onresize();
  let ox, oy;
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    ox = e.clientX;
    oy = e.clientY;
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) {
      yaw -= (e.clientX - ox) * 0.008;
      pitch = T.MathUtils.clamp(pitch + (e.clientY - oy) * 0.005, -0.12, 0.85);
      ox = e.clientX;
      oy = e.clientY;
    }
  };
  build();
  $("intro").hidden = true;
  $("hud").hidden = false;
  note("Joystick / WASD se chalo • Drag karke dekho");
  requestAnimationFrame(frame);
  networkStart(ws, first);
}
