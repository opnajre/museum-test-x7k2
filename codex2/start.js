const $ = (id) => document.getElementById(id);
const validCode = (code) => /^[A-Z0-9]{6,20}$/.test(code);
const linkCode = location.hash.slice(1).toUpperCase();
let room = validCode(linkCode)
  ? linkCode
  : Array.from(
      crypto.getRandomValues(new Uint8Array(8)),
      (n) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32],
    ).join("");
function setRoom(code) {
  room = code;
  history.replaceState(null, "", "#" + room);
  $("code").textContent = room;
}
setRoom(room);
let timeout;
function note(s) {
  clearTimeout(timeout);
  $("notice").hidden = false;
  $("notice").textContent = s;
  timeout = setTimeout(() => ($("notice").hidden = true), 3500);
}
$("copy").onclick = $("statusBtn").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    note("Room link copy ho gaya!");
  } catch {
    prompt("Copy room link", location.href);
  }
};
$("home").onclick = () => {
  history.replaceState(null, "", location.pathname + location.search);
  location.reload();
};
const viewport = window.visualViewport;
function fit() {
  const height = viewport?.height || innerHeight,
    root = document.documentElement;
  root.style.setProperty("--vh", height + "px");
  root.style.setProperty("--vt", (viewport?.offsetTop || 0) + "px");
  root.classList.toggle("compact", height < 275);
  if (!$("panel").hidden)
    $("historyList").scrollTop = $("historyList").scrollHeight;
}
viewport?.addEventListener("resize", fit);
viewport?.addEventListener("scroll", fit);
addEventListener("resize", fit);
fit();
$("screenBtn").onclick = async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    try {
      await screen.orientation.lock("landscape");
    } catch {
      note("Landscape ke liye phone ghumao");
    }
  } catch {
    note("Is browser mein full screen available nahi hai");
  }
};
document.addEventListener("fullscreenchange", () => {
  $("screenBtn").textContent = document.fullscreenElement
    ? "⛶ Exit"
    : "⛶ Full Screen";
  if (!document.fullscreenElement)
    try {
      screen.orientation.unlock();
    } catch {}
  fit();
});
let scripts,
  probe,
  attempt = 0,
  deadline;
function loadGame() {
  return (scripts ??= (async () => {
    for (const src of ["three.min.js", "voice.js", "relay.js", "game.js"]) {
      await new Promise((ok, fail) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = ok;
        script.onerror = () => {
          script.remove();
          fail();
        };
        document.head.append(script);
      });
    }
  })());
}
$("start").onclick = async () => {
  $("start").disabled = $("openJoin").disabled = true;
  try {
    await loadGame();
    startMuseum();
  } catch {
    note("Load nahi hua • Reload karo");
    $("start").onclick = () => location.reload();
  } finally {
    $("start").disabled = $("openJoin").disabled = false;
  }
};
function cancelProbe() {
  attempt++;
  clearTimeout(deadline);
  probe?.close();
  probe = null;
  $("joinSubmit").disabled = $("roomInput").disabled = false;
}
function errorJoin(message) {
  cancelProbe();
  $("joinError").textContent = message;
  $("roomInput").focus();
  $("roomInput").select();
}
$("openJoin").onclick = () => {
  $("roomInput").value = "";
  $("joinError").textContent = "Dost ka room code daalo";
  $("joinDialog").showModal();
  $("roomInput").focus();
};
$("cancelJoin").onclick = () => $("joinDialog").close();
$("joinDialog").onclose = cancelProbe;
$("joinForm").onsubmit = async (e) => {
  e.preventDefault();
  const code = $("roomInput").value.trim().toUpperCase();
  if (!validCode(code))
    return errorJoin(
      code
        ? "Code mein 6–20 letters ya numbers daalo"
        : "Pehle room code daalo",
    );
  const current = ++attempt;
  $("joinSubmit").disabled = $("roomInput").disabled = true;
  $("joinError").textContent = "Room dhoond rahe hain…";
  deadline = setTimeout(
    () => errorJoin("Connection nahi mila • Phir try karo"),
    12000,
  );
  try {
    await loadGame();
    if (current !== attempt) return;
    const ws = (probe = openSocket(code));
    ws.onclose = (e) => {
      if (current === attempt)
        errorJoin(
          e.code === 4003
            ? "Room full hai"
            : "Connection nahi mila • Phir try karo",
        );
    };
    ws.onmessage = (e) => {
      if (current !== attempt) return;
      const d = JSON.parse(e.data);
      if (d.type !== "state") return;
      if (!d.duo)
        return errorJoin(
          "Room nahi mila • Code check karo ya host ko Start karne bolo",
        );
      clearTimeout(deadline);
      probe = null;
      setRoom(code);
      $("joinDialog").close();
      startMuseum(ws, e);
    };
  } catch {
    if (current === attempt) errorJoin("Load nahi hua • Page reload karo");
  }
};
if (validCode(linkCode)) $("start").click();
