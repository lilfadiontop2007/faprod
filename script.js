// --- 3D MOUSE TILT ENGINE ---
const cards = document.querySelectorAll('.tilt-card');

document.addEventListener('mousemove', (e) => {
  const xAxis = (window.innerWidth / 2 - e.pageX) / 45;
  const yAxis = (window.innerHeight / 2 - e.pageY) / 45;

  cards.forEach(card => {
    if (!card.classList.contains('hidden')) {
      card.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    }
  });
});

document.addEventListener('mouseleave', () => {
  cards.forEach(card => {
    card.style.transform = `rotateY(0deg) rotateX(0deg)`;
  });
});

// --- SCREEN & AUTH LOGIC ---
const authScreen = document.getElementById('auth-screen');
const studioScreen = document.getElementById('studio-screen');
const loginTab = document.getElementById('login-tab');
const signupTab = document.getElementById('signup-tab');
const submitBtn = document.getElementById('submit-btn');
const authForm = document.getElementById('auth-form');
const welcomeMsg = document.getElementById('welcome-msg');

const googleBtn = document.getElementById('google-btn');
const appleBtn = document.getElementById('apple-btn');

function enterStudio(name, provider) {
  welcomeMsg.textContent = `Producer: ${name} (${provider})`;
  authScreen.classList.add('hidden');
  studioScreen.classList.remove('hidden');
}

googleBtn.addEventListener('click', () => {
  enterStudio('Google_Producer', 'Google Account');
});

appleBtn.addEventListener('click', () => {
  enterStudio('Apple_Producer', 'Apple ID');
});

loginTab.addEventListener('click', () => {
  loginTab.classList.add('active');
  signupTab.classList.remove('active');
  submitBtn.textContent = 'Enter Studio';
});

signupTab.addEventListener('click', () => {
  signupTab.classList.add('active');
  loginTab.classList.remove('active');
  submitBtn.textContent = 'Create Account';
});

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const producerName = document.getElementById('username').value || 'Guest';
  enterStudio(producerName, 'FAPROD Account');
});

// --- DARK / LIGHT MODE TOGGLE ---
const themeToggleBtn = document.getElementById('theme-toggle');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    if (document.body.classList.contains('light-mode')) {
      themeToggleBtn.textContent = '🌙 Dark Mode';
    } else {
      themeToggleBtn.textContent = '☀️ Light Mode';
    }
  });
}

// --- SYNTHESIS ENGINE (DUCKED FOR VOCAL PRIORITY) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  gain.gain.setValueAtTime(0.5, now);
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  if (type === 'kick') {
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.5);
    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } else if (type === 'snare') {
    osc.frequency.setValueAtTime(200, now);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === 'hihat') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, now);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now);
    osc.stop(now + 0.08);
  } else if (type === 'clap') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(450, now);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'bass808') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.6);
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.start(now);
    osc.stop(now + 0.6);
  }
}

// --- PAD MAPPING (MOUSE & KEYBOARD) ---
const pads = [
  { id: 'kick-btn', type: 'kick', key: 'a' },
  { id: 'snare-btn', type: 'snare', key: 's' },
  { id: 'hihat-btn', type: 'hihat', key: 'd' },
  { id: 'clap-btn', type: 'clap', key: 'f' },
  { id: 'bass808-btn', type: 'bass808', key: 'g' }
];

pads.forEach(p => {
  const btn = document.getElementById(p.id);
  if (btn) {
    btn.addEventListener('mousedown', () => {
      playSound(p.type);
      btn.classList.add('pressed');
    });

    btn.addEventListener('mouseup', () => {
      btn.classList.remove('pressed');
    });

    btn.addEventListener('mouseleave', () => {
      btn.classList.remove('pressed');
    });
  }
});

document.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const key = e.key.toLowerCase();
  
  const pad = pads.find(p => p.key === key);
  if (pad && !e.repeat) {
    playSound(pad.type);
    const btn = document.getElementById(pad.id);
    if (btn) {
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 120);
    }
  }
});

// --- FL STUDIO 16-STEP SEQUENCER ---
const tracks = [
  { name: 'KICK', type: 'kick' },
  { name: 'SNARE', type: 'snare' },
  { name: 'HI-HAT', type: 'hihat' },
  { name: 'CLAP', type: 'clap' },
  { name: '808 BASS', type: 'bass808' }
];

const gridContainer = document.getElementById('sequencer-grid');
const stepButtons = [];

if (gridContainer) {
  tracks.forEach((track, trackIdx) => {
    const row = document.createElement('div');
    row.classList.add('seq-row');

    const label = document.createElement('div');
    label.classList.add('track-label');
    if (track.type === 'bass808') label.classList.add('bass-label');
    label.textContent = track.name;
    row.appendChild(label);

    const stepsDiv = document.createElement('div');
    stepsDiv.classList.add('steps-container');
    stepButtons[trackIdx] = [];

    for (let step = 0; step < 16; step++) {
      const stepBtn = document.createElement('button');
      stepBtn.classList.add('step-btn');
      stepBtn.addEventListener('click', () => {
        stepBtn.classList.toggle('active');
      });
      stepsDiv.appendChild(stepBtn);
      stepButtons[trackIdx][step] = stepBtn;
    }

    row.appendChild(stepsDiv);
    gridContainer.appendChild(row);
  });
}

let isPlaying = false;
let currentStep = 0;
let intervalId = null;

const playBtn = document.getElementById('play-btn');
const stopBtn = document.getElementById('stop-btn');
const clearBtn = document.getElementById('clear-btn');
const bpmSlider = document.getElementById('bpm-slider');
const bpmVal = document.getElementById('bpm-val');

function stepTick() {
  document.querySelectorAll('.step-btn.playing').forEach(btn => btn.classList.remove('playing'));

  tracks.forEach((track, trackIdx) => {
    if (stepButtons[trackIdx] && stepButtons[trackIdx][currentStep]) {
      const btn = stepButtons[trackIdx][currentStep];
      btn.classList.add('playing');
      if (btn.classList.contains('active')) {
        playSound(track.type);
      }
    }
  });

  currentStep = (currentStep + 1) % 16;
}

// --- VOCAL MICROPHONE RECORDER & GAIN PRIORITY ENGINE ---
const recBtn = document.getElementById('rec-btn');
const recordingStatus = document.getElementById('recording-status');
const playbackContainer = document.getElementById('playback-container');
const playbackAudio = document.getElementById('playback-audio');
const deleteRecBtn = document.getElementById('delete-rec-btn');
const vocalTimeDisplay = document.getElementById('vocal-time-display');
const vocalVolSlider = document.getElementById('vocal-vol-slider');

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

let vocalSourceNode = null;
let vocalGainNode = null;

if (playbackAudio) {
  playbackAudio.addEventListener('canplaythrough', () => {
    if (!vocalGainNode && audioCtx) {
      try {
        vocalSourceNode = audioCtx.createMediaElementSource(playbackAudio);
        vocalGainNode = audioCtx.createGain();
        vocalGainNode.gain.value = vocalVolSlider ? parseFloat(vocalVolSlider.value) : 1.2;
        vocalSourceNode.connect(vocalGainNode);
        vocalGainNode.connect(audioCtx.destination);
      } catch (e) {
        console.log('Gain node connection note:', e);
      }
    }
  }, { once: true });
}

if (vocalVolSlider) {
  vocalVolSlider.addEventListener('input', () => {
    if (vocalGainNode) {
      vocalGainNode.gain.value = parseFloat(vocalVolSlider.value);
    }
  });
}

if (recBtn) {
  recBtn.addEventListener('click', async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunks.push(e.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
          const audioUrl = URL.createObjectURL(audioBlob);
          playbackAudio.src = audioUrl;
          playbackContainer.classList.remove('hidden');
        };

        mediaRecorder.start();
        isRecording = true;
        recBtn.textContent = '⏹ STOP REC';
        recBtn.classList.add('recording');
        recordingStatus.classList.remove('hidden');
        playbackContainer.classList.add('hidden');

      } catch (err) {
        alert('Microphone access denied or not supported by your browser.');
        console.error(err);
      }
    } else {
      mediaRecorder.stop();
      isRecording = false;
      recBtn.textContent = '⏺ REC';
      recBtn.classList.remove('recording');
      recordingStatus.classList.add('hidden');
    }
  });
}

if (deleteRecBtn) {
  deleteRecBtn.addEventListener('click', () => {
    playbackAudio.pause();
    playbackAudio.src = '';
    playbackContainer.classList.add('hidden');
    audioChunks = [];
  });
}

playbackAudio.addEventListener('timeupdate', () => {
  const current = formatTime(playbackAudio.currentTime);
  const total = formatTime(playbackAudio.duration || 0);
  if (vocalTimeDisplay) vocalTimeDisplay.textContent = `${current} / ${total}`;
});

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function startSequencer() {
  if (isPlaying) return;
  isPlaying = true;
  const bpm = bpmSlider ? parseInt(bpmSlider.value) : 130;
  const stepTimeMs = (60 / bpm / 4) * 1000;
  
  if (playbackAudio.src && playbackAudio.src !== window.location.href) {
    playbackAudio.currentTime = 0;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    playbackAudio.play().catch(e => console.log('Audio play error:', e));
  }

  stepTick();
  intervalId = setInterval(stepTick, stepTimeMs);
}

function stopSequencer() {
  isPlaying = false;
  clearInterval(intervalId);
  currentStep = 0;
  document.querySelectorAll('.step-btn.playing').forEach(btn => btn.classList.remove('playing'));

  if (playbackAudio.src) {
    playbackAudio.pause();
    playbackAudio.currentTime = 0;
  }
}

if (playBtn) playBtn.addEventListener('click', startSequencer);
if (stopBtn) stopBtn.addEventListener('click', stopSequencer);

if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    document.querySelectorAll('.step-btn.active').forEach(btn => btn.classList.remove('active'));
  });
}

if (bpmSlider && bpmVal) {
  bpmSlider.addEventListener('input', () => {
    bpmVal.textContent = bpmSlider.value;
    if (isPlaying) {
      clearInterval(intervalId);
      const stepTimeMs = (60 / parseInt(bpmSlider.value) / 4) * 1000;
      intervalId = setInterval(stepTick, stepTimeMs);
    }
  });
}

// --- MOUSE CLICK 'X' EFFECT ---
document.addEventListener('click', (e) => {
  const clickMark = document.createElement('div');
  clickMark.classList.add('click-x');
  clickMark.textContent = '✕';
  clickMark.style.left = `${e.clientX}px`;
  clickMark.style.top = `${e.clientY}px`;
  document.body.appendChild(clickMark);
  setTimeout(() => clickMark.remove(), 350);
});