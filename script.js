const $ = (id) => document.getElementById(id);
const ui = {
  loading: $("loading"), intro: $("intro"), announcement: $("announcement"),
  notice: $("notice"), empty: $("emptyNotice"), controls: $("controls"),
  place: $("placeKicker"), name: $("winnerName"), institution: $("winnerInstitution"),
  title: $("winnerTitle"), progress: $("progressBar"), counter: $("counter"),
  countdown: $("countdown"), countdownNumber: $("countdownNumber"),
  announcementVideo: $("announcementVideo"),
  openingLogo: $("openingLogo"), presenting: $("presenting"),
  certificateView: $("certificateView"), certificateCanvas: $("certificateCanvas"),
  rankingBoard: $("rankingBoard"), rankingList: $("rankingList"), rankingDots: $("rankingDots")
};
const winners = [
  { id:"P011", rank:1, place:"Juara 1", name:"Saniatun Nafisah", institution:"Phoenix Creative Kingdom (PCK)", title:"projectbirthdayfromsania", score:276 },
  { id:"P32024F4D", rank:2, place:"Juara 2", name:"HERA", institution:"Phoenix Creative Kingdom (PCK)", title:"birthday-devymae.tiiny.site", score:267 },
  { id:"P601799DD", rank:3, place:"Juara 3", name:"Mia Al-Malik", institution:"PCK (Phoenix Creative Kingdom)", title:"Selamat Ulang Tahun Kak DevyMae", score:267 },
  { id:"PAFA4B154", rank:4, place:"Juara Harapan 1", name:"Damai Ami Hasmaranto", institution:"Phoenix Creative Kingdom", title:"Damai-kartu-ulang-tahun-devymae (1).html", score:264 },
  { id:"P311F264F", rank:5, place:"Juara Harapan 2", name:"Esty Permata", institution:"Phoenix Creative Kingdom", title:"happybirthdaydevymaefromestypermata", score:258 },
  { id:"P79F1E3A9", rank:6, place:"Juara Harapan 3", name:"Shanty Yamato", institution:"PHOENIX CREATIVE KINGDOM", title:"Kartu_ucapan_ultah_2026", score:255 }
];

const finalists = [
  { id:"P011", rank:1, place:"Peringkat 1", name:"Saniatun Nafisah", institution:"Phoenix Creative Kingdom (PCK)", title:"projectbirthdayfromsania", score:276 },
  { id:"P32024F4D", rank:2, place:"Peringkat 2", name:"HERA", institution:"Phoenix Creative Kingdom (PCK)", title:"birthday-devymae.tiiny.site", score:267 },
  { id:"P601799DD", rank:3, place:"Peringkat 3", name:"Mia Al-Malik", institution:"PCK (Phoenix Creative Kingdom)", title:"Selamat Ulang Tahun Kak DevyMae", score:267 },
  { id:"PAFA4B154", rank:4, place:"Peringkat 4", name:"Damai Ami Hasmaranto", institution:"Phoenix Creative Kingdom", title:"Damai-kartu-ulang-tahun-devymae (1).html", score:264 },
  { id:"P311F264F", rank:5, place:"Peringkat 5", name:"Esty Permata", institution:"Phoenix Creative Kingdom", title:"happybirthdaydevymaefromestypermata", score:258 },
  { id:"P79F1E3A9", rank:6, place:"Peringkat 6", name:"Shanty Yamato", institution:"PHOENIX CREATIVE KINGDOM", title:"Kartu_ucapan_ultah_2026", score:255 },
  { id:"PB9923598", rank:7, place:"Peringkat 7", name:"Joan Septian", institution:"PHOENIX CRAETIVE KINGDOM", title:"Webcarddevymae", score:234 },
  { id:"PF3CE67B3", rank:8, place:"Peringkat 8", name:"Rayanimasi", institution:"Phoenix Creative Kingdom", title:"RayWebCard", score:231 },
  { id:"P5FF153C1", rank:9, place:"Peringkat 9", name:"Lailanur9", institution:"PCK", title:"Happy Birthdaaay Kak DevyMaey", score:228 },
  { id:"P002", rank:10, place:"Peringkat 10", name:"Zee zeesty", institution:"PCK", title:"Zeestycard", score:216 },
  { id:"PE3870871", rank:11, place:"Peringkat 11", name:"Villy", institution:"PCK", title:"Happy-birthday-devymaefromvilly", score:210 },
  { id:"P014", rank:12, place:"Peringkat 12", name:"Giovanna Maria Vianney", institution:"Phoenix Creative Kingdom", title:"Monreve88", score:207 },
  { id:"P003", rank:13, place:"Peringkat 13", name:"Purwanti Daimi", institution:"Universitas Mayasari Bakti", title:"Selamat Ulang Tahun Devy Mae", score:201 },
  { id:"P1156A8F9", rank:14, place:"Peringkat 14", name:"Niken", institution:"Phoenix Creative Kingdom", title:"Selamat ulang tahun ka devy", score:198 },
  { id:"P001", rank:15, place:"Peringkat 15", name:"Heni Nafarin", institution:"Umum (Ibu Rumah Tangga)", title:"kartu-DevyMae-tahun-baru-2027", score:195 }
];
const finalistsAlphabetical = [...finalists].sort((a, b) =>
  a.name.localeCompare(b.name, "id", { sensitivity: "base" })
);
let rankingData = finalists.map((participant) => ({ ...participant }));
async function loadRankingCsv() {
  try {
    const response = await fetch("assets/webcard-ranking-2026-12-17.csv");
    if (!response.ok) return;
    const text = await response.text();
    const rows = text.trim().split(/\r?\n/).map((line) => {
      const values = [];
      let value = "";
      let quoted = false;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"' && line[i + 1] === '"') {
          value += '"';
          i++;
        } else if (line[i] === '"') {
          quoted = !quoted;
        } else if (line[i] === "," && !quoted) {
          values.push(value);
          value = "";
        } else {
          value += line[i];
        }
      }
      values.push(value);
      return values;
    });
    rankingData = rows.slice(1).filter((row) => row.length >= 6).map((row) => ({
      rank: Number(row[0]),
      id: row[1],
      name: row[2],
      institution: row[3],
      title: row[4],
      score: Number(row[5])
    })).sort((a, b) => b.score - a.score || a.rank - b.rank);
  } catch (error) {
    console.warn("Ranking CSV tidak dapat dimuat", error);
  }
}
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
let countdownBuffer = null;
let countdownSource = null;
let countdownSyncTimer = null;

async function loadCountdownAudio() {
  ensureAudio();
  if (!audioContext) return null;
  if (countdownBuffer) return countdownBuffer;
  const response = await fetch("assets/countdown-liftoff.mp3");
  const bytes = await response.arrayBuffer();
  countdownBuffer = await audioContext.decodeAudioData(bytes);
  return countdownBuffer;
}

function stopCountdownAudio() {
  if (countdownSource) {
    try { countdownSource.stop(); } catch (error) {}
    countdownSource = null;
  }
  if (countdownSyncTimer) {
    clearInterval(countdownSyncTimer);
    countdownSyncTimer = null;
  }
}

function playLocalBacksound() {
  awardAudio = awardAudio || $("awardAudio");
  if (!awardAudio || !audioEnabled) return;
  if (youtubeReady) {
    stopLocalBacksound();
    return;
  }
  awardAudio.onplaying = () => {};
  awardAudio.onerror = () => {
    console.warn("Backsound pembuka gagal dimuat");
  };
  awardAudio.muted = false;
  const attempt = awardAudio.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {});
  }
}

function stopLocalBacksound() {
  if (!awardAudio) awardAudio = $("awardAudio");
  if (awardAudio) {
    awardAudio.pause();
  }
}

function setBacksoundVolume(volume) {
  awardAudio = awardAudio || $("awardAudio");
  if (!awardAudio) return;
  const fromVolume = awardAudio.volume;
  const targetVolume = Math.max(0, Math.min(1, volume));
  const startedAt = performance.now();
  const duration = 350;
  const changeVolume = (now) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    awardAudio.volume = fromVolume + (targetVolume - fromVolume) * progress;
    if (progress < 1) requestAnimationFrame(changeVolume);
  };
  requestAnimationFrame(changeVolume);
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
  [ui.intro, ui.announcement, ui.notice, ui.empty, ui.openingLogo, ui.presenting, ui.countdown, ui.certificateView, ui.rankingBoard]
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
  [55, 73.42, 92.5, 110, 146.83].forEach((tone, index) => {
    playTone(tone, index === 4 ? 1.25 : 0.52, "sawtooth", index === 4 ? 0.07 : 0.045, index * 0.34);
  });
  playTone(220, 0.18, "square", 0.025, 0.08);
  playTone(220, 0.18, "square", 0.025, 0.72);
  playTone(220, 0.18, "square", 0.025, 1.36);
}

function playCountdownBeep(number) {
  ensureAudio();
  if (!audioContext || !audioEnabled) return;
  const now = audioContext.currentTime;
  const frequency = number === 1 ? 880 : 660;
  const oscillator = audioContext.createOscillator();
  const overtone = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "square";
  overtone.type = "triangle";
  oscillator.frequency.setValueAtTime(frequency, now);
  overtone.frequency.setValueAtTime(frequency * 2, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(number === 1 ? 0.13 : 0.095, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
  oscillator.connect(gain);
  overtone.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  overtone.start(now);
  oscillator.stop(now + 0.42);
  overtone.stop(now + 0.42);
  playTone(frequency * 0.5, 0.48, "sawtooth", 0.018);
}

function playOpeningSound() {
  ensureAudio();
  [65.41, 98, 130.81, 196].forEach((tone, index) => {
    playTone(tone, 2.8, "sine", 0.035, index * 0.12);
  });
  playTone(261.63, 1.8, "triangle", 0.04, 0.7);
  playTone(392, 1.8, "triangle", 0.032, 1.05);
}

function playRevealSound() {
  [523.25, 659.25, 783.99, 1046.5].forEach((tone, index) => {
    playTone(tone, 1.1, "sine", 0.06, index * 0.09);
  });
  playTone(65.41, 1.4, "triangle", 0.09);
}

async function startCountdown(onComplete) {
  ensureAudio();
  showOnly(ui.countdown);
  stopCountdownAudio();
  stopLocalBacksound();
  ui.announcementVideo.pause();
  ui.announcementVideo.onloadeddata = null;
  ui.announcementVideo.oncanplay = null;
  ui.announcementVideo.currentTime = 0;
  ui.announcementVideo.muted = false;
  ui.announcementVideo.volume = 1;
  const buffer = await loadCountdownAudio();
  if (!buffer) {
    playLocalBacksound();
    ui.countdown.classList.add("hidden");
    onComplete();
    return;
  }
  stopLocalBacksound();
  if (ui.announcementVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    await new Promise((resolve) => {
      ui.announcementVideo.onloadeddata = resolve;
      ui.announcementVideo.load();
    });
  }
  ui.announcementVideo.onloadeddata = null;
  ui.announcementVideo.currentTime = 0;
  ui.announcementVideo.muted = false;
  ui.announcementVideo.volume = 1;
  const finishCountdown = () => {
    stopCountdownAudio();
    ui.announcementVideo.pause();
    playLocalBacksound();
    playRevealSound();
    ui.countdown.classList.add("hidden");
    onComplete();
  };
  countdownSource = audioContext.createBufferSource();
  const countdownGain = audioContext.createGain();
  countdownGain.gain.setValueAtTime(1, audioContext.currentTime);
  countdownSource.buffer = buffer;
  countdownSource.connect(countdownGain).connect(audioContext.destination);
  countdownSource.onended = finishCountdown;

  const masterStartTime = audioContext.currentTime;
  countdownSource.start(masterStartTime);
  ui.announcementVideo.play().catch((error) => {
    console.warn("Video countdown tidak dapat diputar.", error);
  });
  countdownSyncTimer = setInterval(() => {
    if (!countdownSource) return;
    const elapsed = audioContext.currentTime - masterStartTime;
    if (elapsed >= 0 && Number.isFinite(ui.announcementVideo.duration)) {
      const targetTime = Math.min(elapsed, ui.announcementVideo.duration);
      if (Math.abs(ui.announcementVideo.currentTime - targetTime) > 0.12) {
        ui.announcementVideo.currentTime = targetTime;
      }
    }
  }, 40);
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
    playLocalBacksound();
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
  startAmbient();
  ui.controls.classList.add("hidden");
  showOpeningSequence(() => {
    presentation = finalistsAlphabetical;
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
              stopLocalBacksound();
              ui.announcementVideo.pause();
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
  ui.place.textContent = (presentation === finalists || presentation === finalistsAlphabetical)
    ? "DAFTAR 15 FINALIS"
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

async function drawCertificate() {
  const participant = currentParticipant();
  if (!participant) return;
  const canvas = ui.certificateCanvas;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#eaf3f7";
  ctx.fillRect(0, 0, 1600, 1000);

  const loadImage = (src) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
  let claudeBackground;
  let topRightOrnament;
  let topLeftOrnament;
  let bottomRightOrnament;
  let bottomLeftOrnament;
  try {
    [claudeBackground, topRightOrnament, topLeftOrnament, bottomRightOrnament, bottomLeftOrnament] = await Promise.all([
      loadImage("assets/claude.jpg"),
      loadImage("assets/ornamen-atas-kanan.png"),
      loadImage("assets/ornamen-atas-kiri.png"),
      loadImage("assets/ornamen-bawah-kanan.png"),
      loadImage("assets/ornamen-bawah-kiri.png")
    ]);
  } catch (error) {
    console.warn("Aset visual sertifikat gagal dimuat", error);
  }
  if (claudeBackground) {
    ctx.save();
    ctx.globalAlpha = .10;
    ctx.filter = "blur(9px) saturate(.72)";
    ctx.drawImage(claudeBackground, 34, 34, 1532, 932);
    ctx.restore();
  }

  ctx.save();
  ctx.strokeStyle = "rgba(17,148,225,.10)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 1600; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(x, 920); ctx.stroke();
  }
  for (let y = 80; y < 920; y += 64) {
    ctx.beginPath(); ctx.moveTo(50, y); ctx.lineTo(1550, y); ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#0588d7";
  ctx.lineWidth = 7;
  ctx.strokeRect(34, 34, 1532, 932);
  ctx.strokeStyle = "rgba(65,190,245,.75)";
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, 1496, 896);
  ctx.restore();

  if (topLeftOrnament) {
    ctx.save();
    ctx.globalAlpha = .88;
    ctx.drawImage(topLeftOrnament, 54, 58, 430, 215);
    ctx.restore();
  }
  if (topRightOrnament) {
    ctx.save();
    ctx.globalAlpha = .88;
    ctx.drawImage(topRightOrnament, 1116, 58, 430, 215);
    ctx.restore();
  }
  if (bottomLeftOrnament) {
    ctx.save();
    ctx.globalAlpha = .88;
    ctx.drawImage(bottomLeftOrnament, 54, 728, 290, 230);
    ctx.restore();
  }
  if (bottomRightOrnament) {
    ctx.save();
    ctx.globalAlpha = .88;
    ctx.drawImage(bottomRightOrnament, 1256, 728, 290, 230);
    ctx.restore();
  }

  ctx.textAlign = "center";
  const phoenix = new Image();
  phoenix.onload = () => ctx.drawImage(phoenix, 748, 58, 104, 104);
  phoenix.src = "assets/phoenix-logo.png";

  ctx.fillStyle = "#075fa5";
  ctx.font = "700 20px Outfit, Arial";
  ctx.fillText("PHOENIX CREATIVE KINGDOM", 800, 178);
  ctx.strokeStyle = "#54c9ef";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(455, 202); ctx.lineTo(690, 202); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(910, 202); ctx.lineTo(1145, 202); ctx.stroke();

  ctx.fillStyle = "#087ebf";
  ctx.font = "700 44px Outfit, Arial";
  ctx.fillText(presentation === winners ? "SERTIFIKAT PENGHARGAAN" : "SERTIFIKAT FINALIS", 800, 236);
  ctx.fillStyle = "#31566d";
  ctx.font = "600 19px DM Sans, Arial";
  ctx.fillText(`Nomor: WEBCARD/ID/${participant.id || "000"}/2026`, 800, 268);

  ctx.fillStyle = "#075fa5";
  ctx.font = "700 24px DM Sans, Arial";
  ctx.fillText("Diberikan kepada", 800, 430);
  ctx.fillStyle = "#102f49";
  const participantName = participant.name.toUpperCase();
  ctx.font = participantName.length > 24
    ? "700 50px Playfair Display, Georgia"
    : "700 64px Playfair Display, Georgia";
  ctx.fillText(participantName, 800, 500, 1120);

  ctx.strokeStyle = "#42b9e7";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(430, 525); ctx.lineTo(1170, 525); ctx.stroke();
  ctx.fillStyle = "#087ebf";
  ctx.beginPath(); ctx.arc(800, 525, 5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#087ebf";
  ctx.font = "700 30px DM Sans, Arial";
  ctx.fillText(participant.place, 800, 570);
  ctx.fillStyle = "#36566b";
  ctx.font = "500 22px DM Sans, Arial";
  ctx.fillText("SMART DIGITAL WEBCARD CHALLENGE 2026", 800, 610);

  ctx.fillStyle = "#173f5d";
  ctx.font = "600 20px DM Sans, Arial";
  const title = participant.title || "—";
  ctx.fillText(title.length > 58 ? title.slice(0, 55) + "..." : title, 800, 650, 1000);
  ctx.fillStyle = "#66849a";
  ctx.font = "600 18px DM Sans, Arial";
  ctx.fillText("Indonesia, 23 Desember 2026", 800, 688);

  ctx.strokeStyle = "rgba(69,166,210,.35)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(140, 720); ctx.lineTo(1460, 720); ctx.stroke();

  const stampAdmin = new Image();
  stampAdmin.onload = () => ctx.drawImage(stampAdmin, 285, 728, 150, 150);
  stampAdmin.src = "assets/stamp_Admin.png";
  const stampMentor = new Image();
  stampMentor.onload = () => ctx.drawImage(stampMentor, 725, 728, 150, 150);
  stampMentor.src = "assets/stamp_Mentor.png";
  const stampFounder = new Image();
  stampFounder.onload = () => ctx.drawImage(stampFounder, 1165, 728, 150, 150);
  stampFounder.src = "assets/stamp_Founder.png";

  ctx.fillStyle = "#102f49";
  ctx.font = "700 17px DM Sans, Arial";
  ctx.fillText("(All Admin)", 360, 902);
  ctx.fillText("DevyMae", 800, 902);
  ctx.fillText("Joan Septian", 1240, 902);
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

let rankingPage = 0;
let rankingTimer = null;

function openRanking() {
  stopAutoShow();
  if (rankingTimer) clearInterval(rankingTimer);
  rankingPage = 0;
  renderRankingPage();
  showOnly(ui.rankingBoard);
  ui.controls.classList.remove("hidden");
  $("footerHint").textContent = "Ranking peserta tampil otomatis";
  rankingTimer = setInterval(() => {
    rankingPage = (rankingPage + 1) % Math.ceil(rankingData.length / 5);
    renderRankingPage();
  }, 5500);
}

function closeRanking() {
  if (rankingTimer) {
    clearInterval(rankingTimer);
    rankingTimer = null;
  }
  showOnly(ui.intro);
  ui.controls.classList.add("hidden");
}

function renderRankingPage() {
  const pageSize = 5;
  const pages = Math.ceil(rankingData.length / pageSize);
  rankingPage = Math.max(0, Math.min(rankingPage, pages - 1));
  const rows = rankingData.slice(rankingPage * pageSize, (rankingPage + 1) * pageSize);
  ui.rankingList.innerHTML = rows.map((participant) => {
    const rank = participant.rank || rankingData.indexOf(participant) + 1;
    const score = participant.score === null || participant.score === undefined
      ? "—"
      : Number(participant.score).toLocaleString("id-ID");
    return `<tr style="animation-delay:${rows.indexOf(participant) * 70}ms">
      <td>#${String(rank).padStart(2, "0")}</td>
      <td>${participant.name}</td>
      <td>${score}</td>
    </tr>`;
  }).join("");
  ui.rankingDots.innerHTML = Array.from({ length: pages }, (_, index) =>
    `<i class="${index === rankingPage ? "active" : ""}"></i>`
  ).join("");
}

function next() { stopAutoShow(); if (current < presentation.length - 1) renderWinner(current + 1); else { showOnly(ui.intro); ui.controls.classList.add("hidden"); } }
function previous() { stopAutoShow(); if (current > 0) renderWinner(current - 1); else { showOnly(ui.intro); ui.controls.classList.add("hidden"); } }

$("startBtn").addEventListener("click", () => {
  stopAutoShow();
  presentation = winners;
  ui.place.textContent = "PENGHARGAAN";
  playLocalBacksound();
  startAmbient();
  startCountdown(() => renderWinner(0));
});
$("finalistsBtn").addEventListener("click", () => {
  stopAutoShow();
  presentation = finalistsAlphabetical;
  ui.place.textContent = "DAFTAR 15 FINALIS";
  playLocalBacksound();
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
$("rankingBtn").addEventListener("click", openRanking);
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
    playLocalBacksound();
    if (ui.countdown.classList.contains("hidden")) setBacksoundVolume(1);
    if (!ui.announcementVideo.paused) ui.announcementVideo.muted = false;
    startAmbient();
    playTone(523.25, 0.35, "sine", 0.05);
  } else {
    stopLocalBacksound();
    ui.announcementVideo.muted = true;
    stopAmbient();
  }
});
document.addEventListener("keydown", (e) => {
  if (audioEnabled) {
    playLocalBacksound();
    if (ui.announcementVideo && ui.announcementVideo.paused) {
      ui.announcementVideo.load();
    }
  }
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
    if (ui.countdown.classList.contains("hidden")) playLocalBacksound();
    if (ui.announcementVideo && ui.countdown.classList.contains("hidden")) {
      ui.announcementVideo.load();
      const unlockVideo = ui.announcementVideo.play();
      if (unlockVideo && typeof unlockVideo.then === "function") {
        unlockVideo.then(() => {
          ui.announcementVideo.pause();
          ui.announcementVideo.currentTime = 0;
        }).catch(() => {});
      }
    }
  }
  ensureAudio();
});

setLoading(false);
showOnly(ui.intro);
loadRankingCsv();
startAutoShow();
