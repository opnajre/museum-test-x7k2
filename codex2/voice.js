let stream,
  pc,
  tx,
  refresh,
  voiceQueue = Promise.resolve(),
  waiting = [];
function resetVoice() {
  clearTimeout(refresh);
  if (pc) {
    pc.onconnectionstatechange = null;
    pc.onicecandidate = null;
    pc.close();
  }
  pc = tx = null;
  waiting = [];
  $("voice").srcObject = null;
}
function stopMic() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  tx?.sender.replaceTrack(null).catch(() => {});
  $("mic").textContent = "Mic off";
}
function failedVoice() {
  resetVoice();
  stopMic();
  note("Voice unavailable • TURN settings check karo");
}
$("mic").onclick = async () => {
  if (stream) return stopMic();
  $("mic").disabled = true;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    $("mic").textContent = "Mic on";
    if (tx) await tx.sender.replaceTrack(stream.getAudioTracks()[0]);
    else if (duo) send({ type: "voice" });
    else note("Mic on • Partner ka wait hai");
  } catch {
    stopMic();
    note("Mic ke liye HTTPS aur permission chahiye");
  } finally {
    $("mic").disabled = false;
  }
};
function voicePacket(d) {
  voiceQueue = voiceQueue
    .then(async () => {
      if (!duo) return;
      if (d.type === "voiceError") return failedVoice();
      if (d.type === "ice") {
        resetVoice();
        const c = (pc = new RTCPeerConnection({
          iceServers: d.servers,
          iceTransportPolicy: "relay",
        }));
        c.onicecandidate = (e) => {
          if (e.candidate && pc === c)
            send({ type: "signal", candidate: e.candidate });
        };
        c.ontrack = (e) => {
          if (pc !== c) return;
          const audio = $("voice");
          audio.srcObject = new MediaStream([e.track]);
          audio.play().catch(() => {
            note("Voice ke liye tap karo");
            document.addEventListener(
              "click",
              () => audio.play().catch(() => {}),
              { once: true },
            );
          });
        };
        c.onconnectionstatechange = () => {
          if (c.connectionState === "failed" && pc === c) {
            resetVoice();
            note("Voice reconnecting");
            setTimeout(() => {
              if (duo && stream && !pc) send({ type: "voice" });
            }, 3500);
          }
        };
        refresh = setTimeout(() => {
          if (duo && stream) send({ type: "voice" });
        }, 3000000);
        if (role === 0) {
          tx = c.addTransceiver("audio", { direction: "sendrecv" });
          if (stream) await tx.sender.replaceTrack(stream.getAudioTracks()[0]);
          await c.setLocalDescription();
          if (pc === c)
            send({ type: "signal", description: c.localDescription });
        }
        return;
      }
      const c = pc;
      if (!c) return;
      if (d.candidate) {
        if (!c.remoteDescription) waiting.push(d.candidate);
        else await c.addIceCandidate(d.candidate);
      }
      if (d.description) {
        await c.setRemoteDescription(d.description);
        if (c !== pc) return;
        if (d.description.type === "offer") {
          tx = c.getTransceivers()[0];
          tx.direction = "sendrecv";
          if (stream) await tx.sender.replaceTrack(stream.getAudioTracks()[0]);
          await c.setLocalDescription();
          if (c === pc)
            send({ type: "signal", description: c.localDescription });
        }
        for (const candidate of waiting.splice(0))
          await c.addIceCandidate(candidate);
      }
    })
    .catch(() => {
      if (duo) failedVoice();
    });
}
