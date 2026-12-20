let socket,
  ready = false,
  duo = false,
  full = false,
  remote = null,
  pendingCut = false,
  retry = 0,
  reconnectTimer,
  lastReply = 0,
  lastMove = "";
const token =
  "museum-" +
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
function send(d) {
  if (!ready || socket?.readyState !== 1) return false;
  socket.send(JSON.stringify(d));
  return true;
}
function status(label) {
  $("statusBtn").textContent = label + " · " + room;
  people.forEach((p, i) => {
    p.root.visible = i === role || duo;
    p.tag.hidden = !p.root.visible;
  });
}
function lost(ws, blocked = false) {
  if (socket !== ws) return;
  socket = null;
  ready = duo = false;
  remote = null;
  full = blocked;
  resetVoice();
  status(full ? "Room full" : "Reconnecting");
  ws.close();
  if (full) {
    note("Room full • Sirf 2 log join kar sakte hain");
    return;
  }
  clearTimeout(reconnectTimer);
  reconnectTimer = setTimeout(
    connect,
    Math.min(12000, 500 * 2 ** retry++) + Math.random() * 300,
  );
}
function connect() {
  clearTimeout(reconnectTimer);
  if (socket || full) return;
  let url = new URL(window.MUSEUM_RELAY + room, location.origin);
  url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const ws = (socket = new WebSocket(url, token));
  lastReply = Date.now();
  ws.onclose = (e) => lost(ws, e.code === 4003);
  ws.onmessage = (e) => {
    if (socket !== ws) return;
    const d = JSON.parse(e.data);
    lastReply = Date.now();
    switch (d.type) {
      case "state": {
        const joined = !duo && d.duo;
        role = d.role;
        duo = d.duo;
        ready = true;
        retry = 0;
        status(duo ? "Duo" : "Solo");
        if (!duo) {
          remote = null;
          resetVoice();
        }
        if (joined) {
          lastMove = "";
          if (stream) send({ type: "voice" });
          note("Connected • " + people[role].name);
        }
        if (d.partner) remote = d.partner;
        else if (joined) remote = null;
        if (d.elapsed !== null) {
          pendingCut = false;
          if (!celebrated) {
            if (d.elapsed < 8000) {
              celebrate();
              dance = (8000 - d.elapsed) / 1000;
              remote = null;
            } else {
              celebrated = true;
              flames.forEach((f) => (f.visible = false));
            }
          }
        } else if (pendingCut) send({ type: "cut" });
        break;
      }
      case "move":
        remote = d;
        break;
      case "chat":
        bubble(1 - role, d.text);
        if (people[1 - role].tag.hidden)
          note(people[1 - role].name + " • " + d.text);
        break;
      case "ice":
      case "signal":
      case "voiceError":
        voicePacket(d);
    }
  };
}
function networkStart() {
  status("Connecting");
  connect();
  addEventListener("online", connect);
  addEventListener("offline", () => {
    if (socket) lost(socket);
  });
  setInterval(() => {
    if (!socket) return;
    if (Date.now() - lastReply > 22000) return lost(socket);
    send({ type: "ping" });
  }, 7000);
  setInterval(() => {
    if (!ready || !duo || socket.bufferedAmount > 8192) return;
    const p = people[role],
      { x, z } = p.root.position;
    const data = { type: "move", x, z, a: p.angle, w: !!p.walk && !dance },
      key = JSON.stringify(data);
    if (key !== lastMove && send(data)) lastMove = key;
  }, 80);
}
function interpolate(p, dt) {
  if (!duo || !remote || dance) return;
  const v = p.root.position,
    k = 1 - Math.exp(-16 * dt);
  v.x += (remote.x - v.x) * k;
  v.z += (remote.z - v.z) * k;
  const diff = remote.a - p.angle;
  p.angle += Math.atan2(Math.sin(diff), Math.cos(diff)) * k;
  p.walk = remote.w;
}
