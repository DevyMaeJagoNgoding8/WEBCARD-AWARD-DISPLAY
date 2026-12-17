const $ = (id) => document.getElementById(id);
const ui = {
  loading: $("loading"), intro: $("intro"), announcement: $("announcement"),
  notice: $("notice"), empty: $("emptyNotice"), controls: $("controls"),
  place: $("placeKicker"), name: $("winnerName"), institution: $("winnerInstitution"),
  title: $("winnerTitle"), progress: $("progressBar"), counter: $("counter"),
  countdown: $("countdown"), countdownNumber: $("countdownNumber"),
  openingLogo: $("openingLogo"), presenting: $("presenting"),
  certificateView: $("certificateView"), certificateCanvas: $("certificateCanvas")
};
const winners = [
  { place:"Juara 1", name:"Saniatun Nafisah", institution:"Phoenix Creative Kingdom (PCK)", title:"projectbirthdayfromsania" },
  { place:"Juara 2", name:"HERA", institution:"Phoenix Creative Kingdom (PCK)", title:"birthday-devymae.tiiny.site" },
  { place:"Juara 3", name:"Mia Al-Malik", institution:"PCK (Phoenix Creative Kingdom)", title:"Selamat Ulang Tahun Kak DevyMae" },
  { place:"Juara Harapan 1", name:"Damai Ami Hasmaranto", institution:"Phoenix Creative Kingdom", title:"Damai-kartu-ulang-tahun-devymae (1).html" },
  { place:"Juara Harapan 2", name:"Esty Permata", institution:"Phoenix Creative Kingdom", title:"happybirthdaydevymaefromestypermata" },
  { place:"Juara Harapan 3", name:"Shanty Yamato", institution:"PHOENIX CREATIVE KINGDOM", title:"Kartu_ucapan_ultah_2026" }
];

const finalists = [
  { place:"Finalis 1", name:"Saniatun Nafisah", institution:"Phoenix Creative Kingdom (PCK)", title:"projectbirthdayfromsania" },
  { place:"Finalis 2", name:"HERA", institution:"Phoenix Creative Kingdom (PCK)", title:"birthday-devymae.tiiny.site" },
  { place:"Finalis 3", name:"Mia Al-Malik", institution:"PCK (Phoenix Creative Kingdom)", title:"Selamat Ulang Tahun Kak DevyMae" },
  { place:"Finalis 4", name:"Damai Ami Hasmaranto", institution:"Phoenix Creative Kingdom", title:"Damai-kartu-ulang-tahun-devymae (1).html" },
  { place:"Finalis 5", name:"Esty Permata", institution:"Phoenix Creative Kingdom", title:"happybirthdaydevymaefromestypermata" },
  { place:"Finalis 6", name:"Shanty Yamato", institution:"PHOENIX CREATIVE KINGDOM", title:"Kartu_ucapan_ultah_2026" },
  { place:"Finalis 7", name:"Joan Septian", institution:"PHOENIX CRAETIVE KINGDOM", title:"Webcarddevymae" },
  { place:"Finalis 8", name:"Rayanimasi", institution:"Phoenix Creative Kingdom", title:"RayWebCard" },
  { place:"Finalis 9", name:"Lailanur9", institution:"PCK", title:"Happy Birthdaaay Kak DevyMaey" },
  { place:"Finalis 10", name:"Zee zeesty", institution:"PCK", title:"Zeestycard" },
  { place:"Finalis 11", name:"Villy", institution:"PCK", title:"Happy-birthday-devymaefromvilly" },
  { place:"Finalis 12", name:"Giovanna Maria Vianney", institution:"Phoenix Creative Kingdom", title:"Monreve88" },
  { place:"Finalis 13", name:"Purwanti Daimi", institution:"Universitas Mayasari Bakti", title:"Selamat Ulang Tahun Devy Mae" },
  { place:"Finalis 14", name:"Niken", institution:"Phoenix Creative Kingdom", title:"Selamat ulang tahun ka devy" },
  { place:"Finalis 15", name:"Heni Nafarin", institution:"Umum (Ibu Rumah Tangga)", title:"kartu-DevyMae-tahun-baru-2027" }
];
let current = -1;
let presentation = winners;
let audioEnabled = true;
let audioContext = null;
let ambientNodes = [];
let ambientTimer = null;
let youtubePlayer = null;
let youtubeApiLoading = false;
let autoSlideTimer = null;
let autoShowRunning = false;
let awardAudio = null;
let youtubeReady = false;
let youtubePlaying = false;

function playLocalBacksound() {
  awardAudio = awardAudio || $("awardAudio");
  if (!awardAudio || !audioEnabled) return;
  if (youtubeReady) {
    stopLocalBacksound();
    return;
  }
  awardAudio.onplaying = () => $("soundGate")?.classList.add("hidden");
  awardAudio.onerror = () => {
    const gate = $("soundGate");
    if (gate) {
      gate.textContent = "SUARA GAGAL DIMUAT";
      gate.classList.remove("hidden");
    }
  };
  awardAudio.muted = false;
  awardAudio.volume = 1;
  const attempt = awardAudio.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {
      const gate = $("soundGate");
      if (gate) gate.classList.remove("hidden");
    });
  }
}

function stopLocalBacksound() {
  if (!awardAudio) awardAudio = $("awardAudio");
  if (awardAudio) {
    awardAudio.pause();
  }
}

function loadYoutubeSoundtrack() {
  if (youtubePlayer) {
    youtubePlayer.playVideo();
    if (audioEnabled) youtubePlayer.unMute();
    else youtubePlayer.mute();
    setTimeout(() => {
      if (youtubePlayer?.getPlayerState() === YT.PlayerState.PLAYING) {
        youtubePlaying = true;
        stopLocalBacksound();
      }
    }, 1200);
    return;
  }
  if (youtubeApiLoading) return;
  youtubeApiLoading = true;

  const previousCallback = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => {
    if (typeof previousCallback === "function") previousCallback();
    youtubePlayer = new YT.Player("youtubeSoundtrack", {
      width: 1,
      height: 1,
      videoId: "z-8N5f54pF8",
      playerVars: {
        autoplay: 1,
        controls: 0,
        loop: 1,
        playlist: "z-8N5f54pF8",
        playsinline: 1,
        rel: 0,
        modestbranding: 1
      },
      events: {
        onReady: (event) => {
          youtubeReady = true;
          event.target.setVolume(55);
          if (audioEnabled) {
            event.target.unMute();
            event.target.playVideo();
          } else {
            event.target.mute();
          }
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            youtubePlaying = true;
            stopLocalBacksound();
            $("soundGate")?.classList.add("hidden");
          }
          if (event.data === YT.PlayerState.ENDED) {
            event.target.seekTo(0);
            event.target.playVideo();
          }
        },
        onError: () => {
          youtubeReady = false;
          youtubePlaying = false;
          playLocalBacksound();
        }
      }
    });
  };

  const script = document.createElement("script");
  script.src = "https://www.youtube.com/iframe_api";
  script.onerror = () => { youtubeApiLoading = false; };
  document.head.appendChild(script);
}

function showOnly(section) {
  [ui.intro, ui.announcement, ui.notice, ui.empty, ui.openingLogo, ui.presenting, ui.certificateView]
    .forEach(el => el && el.classList.add("hidden"));
  if (section) section.classList.remove("hidden");
}
function setLoading(on) { ui.loading.classList.toggle("hidden", !on); }

function ensureAudio() {
  if (!audioContext) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioContext = new AudioContext();
  }
  if (audioContext?.state === "suspended") audioContext.resume();
}

function stopAmbient() {
  if (ambientTimer) {
    clearInterval(ambientTimer);
    ambientTimer = null;
  }
  ambientNodes.forEach((node) => {
    try { node.stop(); } catch (e) {}
  });
  ambientNodes = [];
}

function startAmbient() {
  if (!audioEnabled) return;
  ensureAudio();
  if (!audioContext) return;
  stopAmbient();

  const masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0.032, audioContext.currentTime);
  masterGain.connect(audioContext.destination);

  [55, 82.41, 110].forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = index === 0 ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.detune.setValueAtTime(index * 3 - 3, audioContext.currentTime);
    gain.gain.setValueAtTime(index === 0 ? 0.015 : 0.008, audioContext.currentTime);
    oscillator.connect(gain).connect(masterGain);
    oscillator.start();
    ambientNodes.push(oscillator);
  });

  const lfo = audioContext.createOscillator();
  const lfoGain = audioContext.createGain();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.07, audioContext.currentTime);
  lfoGain.gain.setValueAtTime(0.006, audioContext.currentTime);
  lfo.connect(lfoGain).connect(masterGain.gain);
  lfo.start();
  ambientNodes.push(lfo);

  const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) {
    noiseData[i] = (Math.random() * 2 - 1) * 0.16;
  }
  const noise = audioContext.createBufferSource();
  const noiseFilter = audioContext.createBiquadFilter();
  const noiseGain = audioContext.createGain();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  noiseFilter.type = "lowpass";
  noiseFilter.frequency.setValueAtTime(380, audioContext.currentTime);
  noiseGain.gain.setValueAtTime(0.018, audioContext.currentTime);
  noise.connect(noiseFilter).connect(noiseGain).connect(masterGain);
  noise.start();
  ambientNodes.push(noise);

  ambientTimer = setInterval(() => {
    if (!audioEnabled) return;
    playTone(55, 1.8, "triangle", 0.018);
    playTone(82.41, 1.5, "sine", 0.012, 0.45);
  }, 4800);
}

function playTone(frequency, duration, type = "sine", volume = 0.08, delay = 0) {
  if (!audioEnabled) return;
  ensureAudio();
  if (!audioContext) return;
  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function playSuspenseBeat() {
  [110, 130.81, 146.83, 174.61].forEach((tone, index) => {
    playTone(tone, 0.8, "triangle", 0.04, index * 0.78);
  });
}

function playRevealSound() {
  [523.25, 659.25, 783.99, 1046.5].forEach((tone, index) => {
    playTone(tone, 1.1, "sine", 0.06, index * 0.09);
  });
  playTone(65.41, 1.4, "triangle", 0.09);
}

function startCountdown(onComplete) {
  ensureAudio();
  playSuspenseBeat();
  ui.countdown.classList.remove("hidden");
  showOnly(null);
  let count = 3;
  ui.countdownNumber.textContent = count;

  const timer = setInterval(() => {
    count -= 1;
    if (count > 0) {
      ui.countdownNumber.textContent = count;
      playTone(220 + (3 - count) * 55, 0.28, "triangle", 0.07);
      return;
    }
    clearInterval(timer);
    ui.countdownNumber.textContent = "!";
    playRevealSound();
    setTimeout(() => {
      ui.countdown.classList.add("hidden");
      onComplete();
    }, 650);
  }, 1000);
}

function animateName(text) {
  ui.name.textContent = "";
  ui.name.setAttribute("aria-label", text);
  const nameWrap = document.createElement("span");
  nameWrap.className = "letter-name";
  [...text].forEach((character, index) => {
    const letter = document.createElement("span");
    letter.textContent = character === " " ? "\u00a0" : character;
    letter.style.animationDelay = (index * 0.055) + "s";
    nameWrap.appendChild(letter);
  });
  ui.name.appendChild(nameWrap);
}

function showOpeningSequence(onComplete) {
  showOnly(ui.openingLogo);
  setTimeout(() => {
    if (!autoShowRunning) return;
    showOnly(ui.presenting);
  }, 3800);
  setTimeout(() => {
    if (!autoShowRunning) return;
    showOnly(ui.intro);
  }, 7600);
  setTimeout(() => {
    if (!autoShowRunning) return;
    onComplete();
  }, 11200);
}

function stopAutoShow() {
  autoShowRunning = false;
  if (autoSlideTimer) {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}

function startAutoShow() {
  if (autoShowRunning) return;
  autoShowRunning = true;
  playLocalBacksound();
  loadYoutubeSoundtrack();
  startAmbient();
  ui.controls.classList.add("hidden");
  showOpeningSequence(() => {
    presentation = finalists;
    current = -1;

    const showFinalist = () => {
      if (!autoShowRunning) return;
      if (current < presentation.length - 1) {
        renderWinner(current + 1);
        return;
      }
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;

      setTimeout(() => {
        if (!autoShowRunning) return;
        startCountdown(() => {
          presentation = winners;
          current = -1;

          const showWinner = () => {
            if (!autoShowRunning) return;
            if (current < presentation.length - 1) {
              renderWinner(current + 1);
              return;
            }
            clearInterval(autoSlideTimer);
            autoSlideTimer = null;
            setTimeout(() => {
              if (!autoShowRunning) return;
              stopAutoShow();
              showOnly(ui.intro);
              ui.controls.classList.add("hidden");
            }, 5000);
          };

          autoSlideTimer = setInterval(showWinner, 7000);
          showWinner();
        });
      }, 1200);
    };

    autoSlideTimer = setInterval(showFinalist, 4200);
    showFinalist();
  });
}

function renderWinner(index) {
  if (!presentation.length) return;
  current = Math.max(0, Math.min(index, presentation.length - 1));
  const w = presentation[current];
  ui.place.textContent = presentation === finalists
    ? "DAFTAR FINALIS"
    : String(w.place || "PENERIMA PENGHARGAAN").toUpperCase();
  animateName(w.name || "Nama tidak tersedia");
  ui.institution.textContent = w.institution || "";
  ui.title.textContent = w.title || "—";
  ui.counter.textContent = (current + 1) + " / " + presentation.length;
  ui.progress.style.width = (((current + 1) / presentation.length) * 100) + "%";
  showOnly(ui.announcement);
  if (autoShowRunning) {
    ui.controls.classList.add("hidden");
    $("footerHint").textContent = "Tayangan berlangsung otomatis";
  } else {
    ui.controls.classList.remove("hidden");
    $("footerHint").textContent = "Gunakan tombol atau tombol panah untuk berpindah";
  }
  playRevealSound();
}

function currentParticipant() {
  if (!presentation.length || current < 0) return null;
  return presentation[current];
}

function drawCertificate() {
  const participant = currentParticipant();
  if (!participant) return;
  const canvas = ui.certificateCanvas;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#fffdf5");
  gradient.addColorStop(0.5, "#f7f1df");
  gradient.addColorStop(1, "#fffdf8");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#b18a3d";
  ctx.lineWidth = 18;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  ctx.strokeStyle = "#1d2447";
  ctx.lineWidth = 3;
  ctx.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);

  const logo = new Image();
  logo.onload = () => {
    ctx.drawImage(logo, 700, 80, 200, 200);

    ctx.fillStyle = "#1d2447";
    ctx.textAlign = "center";
    ctx.font = "700 42px Outfit, Arial";
    ctx.fillText("PHOENIX CREATIVE KINGDOM", 800, 330);
    ctx.fillStyle = "#9b7938";
    ctx.font = "700 28px Outfit, Arial";
    ctx.fillText(presentation === winners ? "SERTIFIKAT PENGHARGAAN" : "SERTIFIKAT FINALIS", 800, 390);

    ctx.fillStyle = "#24283f";
    ctx.font = "500 27px DM Sans, Arial";
    ctx.fillText("Diberikan kepada", 800, 470);

    ctx.fillStyle = "#11162f";
    ctx.font = "700 68px Playfair Display, Georgia";
    ctx.fillText(participant.name, 800, 555);

    ctx.strokeStyle = "#c3a45f";
    ctx.beginPath();
    ctx.moveTo(430, 590);
    ctx.lineTo(1170, 590);
    ctx.stroke();

    ctx.fillStyle = "#24283f";
    ctx.font = "600 31px DM Sans, Arial";
    ctx.fillText(participant.place, 800, 660);
    ctx.font = "500 24px DM Sans, Arial";
    ctx.fillText("SMART DIGITAL WEBCARD CHALLENGE 2026", 800, 720);
    ctx.fillText(participant.title, 800, 770);
    ctx.fillStyle = "#8b6d32";
    ctx.font = "500 22px DM Sans, Arial";
    ctx.fillText(participant.institution, 800, 820);

    ctx.fillStyle = "#24283f";
    ctx.font = "600 24px DM Sans, Arial";
    ctx.fillText("Mentor", 460, 900);
    ctx.fillText("Phoenix Creative Kingdom", 1140, 900);
    ctx.font = "500 21px DM Sans, Arial";
    ctx.fillText("DevyMae", 460, 940);
  };
  logo.src = "assets/phoenix-logo.png";
}

function openCertificate() {
  if (!currentParticipant()) return;
  stopAutoShow();
  drawCertificate();
  showOnly(ui.certificateView);
  ui.controls.classList.add("hidden");
}

function closeCertificate() {
  showOnly(ui.announcement);
  ui.controls.classList.remove("hidden");
}

function next() { stopAutoShow(); if (current < presentation.length - 1) renderWinner(current + 1); else { showOnly(ui.intro); ui.controls.classList.add("hidden"); } }
function previous() { stopAutoShow(); if (current > 0) renderWinner(current - 1); else { showOnly(ui.intro); ui.controls.classList.add("hidden"); } }

$("startBtn").addEventListener("click", () => {
  stopAutoShow();
  presentation = winners;
  ui.place.textContent = "PENGHARGAAN";
  playLocalBacksound();
  loadYoutubeSoundtrack();
  startAmbient();
  startCountdown(() => renderWinner(0));
});
$("finalistsBtn").addEventListener("click", () => {
  stopAutoShow();
  presentation = finalists;
  ui.place.textContent = "DAFTAR FINALIS";
  playLocalBacksound();
  loadYoutubeSoundtrack();
  startAmbient();
  renderWinner(0);
});
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", previous);
$("retryBtn").addEventListener("click", () => showOnly(ui.intro));
$("retryBtn2").addEventListener("click", () => showOnly(ui.intro));
$("fullscreenBtn").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch (e) { console.warn("Mode layar penuh tidak tersedia", e); }
});
$("certificateBtn").addEventListener("click", openCertificate);
$("certificateCloseBtn").addEventListener("click", closeCertificate);
$("certificateDownloadBtn").addEventListener("click", () => {
  const participant = currentParticipant();
  if (!participant) return;
  ui.certificateCanvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeName = participant.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g,"").toLowerCase();
    link.href = url;
    link.download = "sertifikat-" + safeName + ".png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
});
$("certificatePrintBtn").addEventListener("click", () => {
  const dataUrl = ui.certificateCanvas.toDataURL("image/png");
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;
  printWindow.document.write("<html><head><title>Sertifikat</title></head><body style='margin:0;display:grid;place-items:center;background:#fff'><img src='" + dataUrl + "' style='width:100%;height:auto'></body></html>");
  printWindow.document.close();
  printWindow.onload = () => printWindow.print();
});
$("audioBtn").addEventListener("click", () => {
  audioEnabled = !audioEnabled;
  $("audioBtn").textContent = audioEnabled ? "♪" : "×";
  $("audioBtn").title = audioEnabled ? "Matikan efek suara" : "Aktifkan efek suara";
  $("audioBtn").setAttribute("aria-pressed", String(audioEnabled));
  if (audioEnabled) {
    if (youtubePlayer) {
      youtubePlayer.unMute();
      youtubePlayer.playVideo();
      stopLocalBacksound();
    } else {
      loadYoutubeSoundtrack();
      playLocalBacksound();
    }
    startAmbient();
    playTone(523.25, 0.35, "sine", 0.05);
  } else {
    stopLocalBacksound();
    if (youtubePlayer) youtubePlayer.mute();
    stopAmbient();
  }
});
$("soundGate").addEventListener("click", () => {
  audioEnabled = true;
  $("soundGate").classList.add("hidden");
  $("audioBtn").textContent = "♪";
  $("audioBtn").setAttribute("aria-pressed", "true");
  if (youtubePlayer) {
    youtubePlayer.unMute();
    youtubePlayer.playVideo();
    stopLocalBacksound();
  } else {
    loadYoutubeSoundtrack();
    playLocalBacksound();
  }
  startAmbient();
  ensureAudio();
});
document.addEventListener("keydown", (e) => {
  if (audioEnabled) playLocalBacksound();
  if (e.key === "Escape" && !ui.certificateView.classList.contains("hidden")) {
    closeCertificate();
    return;
  }
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); if (!ui.controls.classList.contains("hidden")) next(); }
  if (e.key === "ArrowLeft") { e.preventDefault(); if (!ui.controls.classList.contains("hidden")) previous(); }
  if (e.key.toLowerCase() === "f") $("fullscreenBtn").click();
  if (e.key === "Escape") { stopAutoShow(); showOnly(ui.intro); ui.controls.classList.add("hidden"); }
});

document.addEventListener("pointerdown", () => {
  if (audioEnabled) {
    if (youtubePlayer) {
      youtubePlayer.unMute();
      youtubePlayer.playVideo();
      stopLocalBacksound();
    } else {
      loadYoutubeSoundtrack();
      playLocalBacksound();
    }
  }
  ensureAudio();
}, { once: true });

setLoading(false);
showOnly(ui.intro);
startAutoShow();
