const $ = (id) => document.getElementById(id),
  room = /^#[a-z0-9]{6,20}$/i.test(location.hash)
    ? location.hash.slice(1).toUpperCase()
    : Array.from(
        crypto.getRandomValues(new Uint8Array(8)),
        (n) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32],
      ).join("");
location.hash = room;
$("code").textContent = room;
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
$("home").onclick = () => location.reload();

$("start").onclick = async () => {
  $("start").disabled = true;
  try {
    for (const src of ["three.min.js", "voice.js", "relay.js", "game.js"]) {
      await new Promise((ok, fail) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = ok;
        script.onerror = fail;
        document.head.append(script);
      });
    }
    startMuseum();
  } catch {
    note("Load nahi hua • Reload karo");
    $("start").onclick = () => location.reload();
  } finally {
    $("start").disabled = false;
  }
};
