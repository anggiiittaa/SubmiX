// ===================== STATE =====================
const state = {
  isLoggedIn: localStorage.getItem('isLoggedIn') === 'true' || false,
  role: localStorage.getItem('role') || 'mahasiswa',
  user: {
    id: 'user-001',
    name: 'Azarine',
    email: localStorage.getItem('email') || 'azarine@kumpul.in',
    role: localStorage.getItem('role') || 'mahasiswa',
    xp: 1250,
    level: 5,
    badges: ['early-bird'],
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Azarine'
  },
  tasks: [
    {
      id: 'task-1',
      title: 'Desain UI/UX Dashboard',
      subject: 'Interaksi Manusia & Komputer',
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Buatlah desain dashboard modern dengan tema glassmorphism.',
      submissions: 12
    },
    {
      id: 'task-2',
      title: 'Analisis Algoritma Sorting',
      subject: 'Struktur Data',
      deadline: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
      description: 'Bandingkan efisiensi QuickSort dan MergeSort.',
      submissions: 45
    },
    {
      id: 'task-3',
      title: 'Implementasi React Hooks',
      subject: 'Pemrograman Web',
      deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      description: 'Gunakan useState dan useEffect dalam aplikasi sederhana.',
      submissions: 89
    }
  ],
  toastTimer: null,
  clockTimer: null
};

if (state.isLoggedIn) {
  setUserFromRole(state.role, state.user.email);
}

// ===================== DATA =====================
const XP_RULES = { Early: 15, 'H-1': 10, Deadline: 5, Late: -15 };

const LEADERBOARD = [
  { id: '1', name: 'Alif Kurnia', xp: 2450, level: 12, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alif' },
  { id: '2', name: 'Beby Chika', xp: 2320, level: 11, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Beby' },
  { id: '3', name: 'Catur Prasetyo', xp: 2100, level: 10, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Catur' },
  { id: '4', name: 'Dian Rizki', xp: 1950, level: 9, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dian' },
  { id: '5', name: 'Eka Putri', xp: 1800, level: 9, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eka' },
  { id: '6', name: 'Fajar Maulana', xp: 1750, level: 8, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fajar' }
];

const BADGES = [
  { id: 'early-bird', icon: '🚀', name: '🚀 Early Bird', desc: 'Submit lebih dari 1 hari sebelum deadline.' },
  { id: 'fast-submitter', icon: '⚡', name: '⚡ Fast Submitter', desc: 'Selesaikan dalam 1 jam setelah tugas dipost.' },
  { id: 'on-time-hero', icon: '🎯', name: '🎯 On Time Hero', desc: 'Tidak pernah terlambat selama 5 tugas berturut-turut.' },
  { id: 'late-comer', icon: '🐢', name: '🐢 Late Comer', desc: 'Mengumpulkan tugas terlambat (aduh!).' },
  { id: 'top-ranker', icon: '👑', name: '👑 Top Ranker', desc: 'Masuk top 3 papan peringkat.' },
  { id: 'consistent', icon: '🔥', name: '🔥 Consistent', desc: 'Pertahankan streak selama 7 hari.' }
];

const QUOTES = [
  "Focus on being productive instead of busy.",
  "The secret of getting ahead is getting started.",
  "Small progress is still progress. Keep going!",
  "Your only limit is your mind.",
  "Don't stop when you're tired, stop when you're done."
];

const TOP_PERF = [
  { name: 'Alif Kurnia', score: 98, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alif' },
  { name: 'Beby Chika', score: 95, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Beby' },
  { name: 'Catur Prasetyo', score: 92, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Catur' }
];

// ===================== HELPERS =====================
function getTaskStatus(deadlineISO) {
  const deadline = new Date(deadlineISO);
  const now = new Date();
  const diffMs = deadline - now;
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  if (diffMs < 0) return 'Late';
  if (diffHours <= 0) return 'Deadline';
  if (diffDays < 1) return 'H-1';
  return 'Early';
}

function formatRelativeTime(isoStr) {
  const diff = new Date(isoStr) - new Date();
  const abs = Math.abs(diff);
  const mins = Math.floor(abs / 60000);
  const hrs = Math.floor(abs / 3600000);
  const days = Math.floor(abs / 86400000);
  const past = diff < 0;
  if (days > 0) return past ? `${days} hari yang lalu` : `${days} hari lagi`;
  if (hrs > 0) return past ? `${hrs} jam yang lalu` : `${hrs} jam lagi`;
  return past ? `${mins} menit yang lalu` : `${mins} menit lagi`;
}

function formatDatetime(isoStr) {
  const d = new Date(isoStr);
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatDateOnly(dateInput) {
  const d = new Date(dateInput);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}

function formatTime(d) {
  return d.toTimeString().slice(0, 8);
}

function normalizeNamePart(value) {
  return value
    .replace(/[^a-zA-Z0-9]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function setUserFromRole(role, email = state.user.email) {
  state.role = role;
  state.user.role = role;
  state.user.email = email;

  const localPart = String(email || '').split('@')[0] || 'User';
  const baseName = normalizeNamePart(localPart.split('.')[0] || localPart);

  if (role === 'dosen') {
    state.user.name = `${baseName} S.Kom`;
    state.user.avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(baseName)}`;
  } else {
    state.user.name = baseName;
    state.user.avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(baseName)}`;
  }
}

// ===================== AUTH =====================
function startLiveClock(role) {
  if (state.clockTimer) clearInterval(state.clockTimer);
  if (role !== 'mahasiswa') return;

  state.clockTimer = setInterval(() => {
    const dateEl = document.getElementById('clock-date');
    const liveEl = document.getElementById('clock-live');
    if (dateEl) dateEl.textContent = formatDateOnly(new Date());
    if (liveEl) liveEl.textContent = formatTime(new Date());
  }, 1000);
}

function login(role, email) {
  setUserFromRole(role, email);
  state.isLoggedIn = true;
  localStorage.setItem('isLoggedIn', 'true');
  localStorage.setItem('role', role);
  localStorage.setItem('email', email || state.user.email);

  // Redirect to index.html if on login page
  if (window.location.pathname.includes('login.html')) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('login-page').classList.remove('active');
  document.getElementById('app-page').classList.add('active');

  // Update navbar
  document.getElementById('nav-username').textContent = state.user.name;
  document.getElementById('nav-role').textContent = role;
  document.getElementById('nav-avatar').src = state.user.avatar;

  // Render dashboard
  if (role === 'mahasiswa') {
    document.getElementById('dashboard-mahasiswa').style.display = '';
    document.getElementById('dashboard-dosen').style.display = 'none';
    renderMahasiswaDashboard();
  } else {
    document.getElementById('dashboard-mahasiswa').style.display = 'none';
    document.getElementById('dashboard-dosen').style.display = '';
    renderDosenDashboard();
  }

  // Start clock for mahasiswa
  startLiveClock(role);

  showToast(`Berhasil masuk sebagai ${role === 'dosen' ? 'Dosen' : 'Mahasiswa'}`, 'success');
}

function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  // Simple validation: password must be at least 6 characters
  if (password.length < 6) {
    showToast('Password minimal 6 karakter', 'error');
    return;
  }

  // Determine role based on email
  let role;
  if (email.endsWith('@students.com')) {
    role = 'mahasiswa';
  } else if (email.includes('@')) {
    role = 'dosen';
  } else {
    showToast('Email tidak valid', 'error');
    return;
  }

  // For demo, accept any password
  login(role, email);
}

function logout() {
  state.isLoggedIn = false;
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('role');
  if (state.clockTimer) clearInterval(state.clockTimer);
  // Redirect to login.html
  window.location.href = 'login.html';
}

// ===================== TOAST =====================
function showToast(message, type = 'success') {
  if (state.toastTimer) clearTimeout(state.toastTimer);

  const toast = document.getElementById('toast');
  const icons = { success: '✅', xp: '⭐', info: 'ℹ️', error: '❌' };
  const titles = { success: 'BERHASIL', xp: 'XP GAINED!', info: 'INFO', error: 'ERROR' };

  document.getElementById('toast-icon').textContent = icons[type];
  document.getElementById('toast-title').textContent = titles[type];
  document.getElementById('toast-msg').textContent = message;

  toast.className = `toast ${type}`;
  toast.style.animation = 'none';
  toast.offsetHeight; // reflow
  toast.style.animation = '';

  state.toastTimer = setTimeout(() => toast.classList.add('hidden'), 3500);
}

function closeToast() {
  document.getElementById('toast').classList.add('hidden');
  if (state.toastTimer) clearTimeout(state.toastTimer);
}

// ===================== XP =====================
function addXP(amount) {
  state.user.xp += amount;
  const nextLevelThreshold = state.user.level * 500;
  if (state.user.xp >= nextLevelThreshold) {
    state.user.level++;
    if (typeof confetti !== 'undefined') {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
    showToast(`LEVEL UP! Kamu sekarang level ${state.user.level} 🎉`, 'success');
  }
}

// ===================== MAHASISWA DASHBOARD =====================
function renderMahasiswaDashboard() {
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  const nextLevelXP = state.user.level * 500;
  const progress = Math.min((state.user.xp / nextLevelXP) * 100, 100);

  const el = document.getElementById('dashboard-mahasiswa');
  el.innerHTML = `
    <div class="mhs-grid">
      <div class="mhs-left">
        <!-- Header -->
        <div class="dash-header">
          <div>
            <div class="dash-title">Halo, ${state.user.name}! 👋</div>
            <div class="dash-quote">"${quote}"</div>
          </div>
          <div class="clock-chip">
            <span class="clock-icon">⏰</span>
            <div class="clock-meta">
              <span id="clock-live">${formatTime(new Date())}</span>
              <span id="clock-date">${formatDateOnly(new Date())}</span>
            </div>
          </div>
        </div>

        <!-- Stats -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-bg-icon">⭐</div>
            <div class="stat-label">Level Progress</div>
            <div class="stat-value">${state.user.level}</div>
            <div class="xp-bar-wrap">
              <div class="xp-bar-labels">
                <span>Warrior Scholar</span>
                <span>${state.user.xp} XP</span>
              </div>
              <div class="xp-bar-track">
                <div class="xp-bar-fill" id="xp-bar" style="width: ${progress}%"></div>
              </div>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-bg-icon">🏆</div>
            <div class="stat-label">Tugas Selesai</div>
            <div style="display:flex;align-items:center;gap:12px;margin-top:16px">
              <div style="width:48px;height:48px;background:#d1fae5;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:24px;">📚</div>
              <div>
                <div class="stat-value" style="font-size:32px;color:#1e293b">24</div>
                <div class="stat-sub">Produktif sekali!</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tasks -->
        <div class="tasks-section">
          <div class="section-header">
            <div class="section-title"><span class="section-title-icon">📖</span> Tugas Aktif</div>
            <a href="#" class="section-link">Lihat Riwayat →</a>
          </div>
          <div id="task-list"></div>
        </div>
      </div>

      <div class="mhs-right">
        <!-- Leaderboard -->
        <div class="lb-card">
          <div class="lb-header">
            <div class="lb-title">🏆 Papan Peringkat</div>
            <span class="lb-live">LIVE</span>
          </div>
          <div class="lb-list">
            ${LEADERBOARD.map((p, i) => `
              <div class="lb-item ${i === 0 ? 'gold' : ''}">
                <div class="lb-rank">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</div>
                <img src="${p.avatar}" class="lb-avatar" alt="" />
                <div class="lb-info">
                  <div class="lb-name">${p.name}</div>
                  <div class="lb-level">LEVEL ${p.level}</div>
                </div>
                <div class="lb-xp">
                  <div class="lb-xp-num">${p.xp}</div>
                  <div class="lb-xp-lbl">XP</div>
                </div>
              </div>
            `).join('')}
            <hr class="lb-divider" />
            <div class="lb-item me">
              <div class="lb-rank" style="color:#818cf8;font-size:10px;font-weight:900">07.</div>
              <img src="${state.user.avatar}" class="lb-avatar" alt="" />
              <div class="lb-info">
                <div class="lb-name" style="color:#4f46e5">Kamu</div>
                <div class="lb-level" style="color:#818cf8">PRODIGY</div>
              </div>
              <div class="lb-xp">
                <div class="lb-xp-num">${state.user.xp}</div>
                <div class="lb-xp-lbl">XP</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Badges -->
        <div class="badges-card">
          <div class="badges-title">⭐ Koleksi Badge</div>
          <div class="badges-grid">
            ${BADGES.map(b => `
              <div class="badge-item ${state.user.badges.includes(b.id) ? 'unlocked' : 'locked'}">
                ${b.icon}
                <div class="badge-tooltip">
                  <div class="badge-tooltip-name">${b.name}</div>
                  <div class="badge-tooltip-desc">${b.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="productivity-bar">
            <div class="prod-label">Statistik Produktivitas</div>
            <div class="prod-track">
              <div class="prod-seg" style="flex:80;background:#34d399;"></div>
              <div class="prod-seg" style="flex:15;background:#fbbf24;"></div>
              <div class="prod-seg" style="flex:5;background:#fb7185;"></div>
            </div>
            <div class="prod-legend">
              <div class="prod-legend-item"><div class="prod-dot" style="background:#34d399"></div> Early (80%)</div>
              <div class="prod-legend-item"><div class="prod-dot" style="background:#fbbf24"></div> Deadline (15%)</div>
              <div class="prod-legend-item"><div class="prod-dot" style="background:#fb7185"></div> Late (5%)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  renderTaskList();
}

function renderTaskList() {
  const container = document.getElementById('task-list');
  if (!container) return;

  if (state.tasks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🌟</div>
        <div class="empty-msg">Semua tugas beres! Istirahat dulu ya.</div>
      </div>`;
    return;
  }

  container.innerHTML = state.tasks.map(task => renderTaskCard(task)).join('');

  // Attach events
  state.tasks.forEach(task => {
    const uploadArea = document.getElementById(`upload-${task.id}`);
    const fileInput = document.getElementById(`file-${task.id}`);

    if (uploadArea) {
      uploadArea.addEventListener('click', () => fileInput && fileInput.click());
      uploadArea.addEventListener('dragover', e => { e.preventDefault(); uploadArea.classList.add('dragover'); });
      uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
      uploadArea.addEventListener('drop', e => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        if (e.dataTransfer.files[0]) handleFileSelect(task.id, e.dataTransfer.files[0]);
      });
    }

    if (fileInput) {
      fileInput.addEventListener('change', e => {
        if (e.target.files[0]) handleFileSelect(task.id, e.target.files[0]);
      });
    }
  });
}

function renderTaskCard(task) {
  const status = getTaskStatus(task.deadline);
  const statusClass = status === 'H-1' ? 'H1' : status;
  const xpLabel = status === 'Early' ? '(+15XP)' : status === 'H-1' ? '(+10XP)' : status === 'Deadline' ? '(+5XP)' : '(-15XP)';
  const deadlineLabel = formatDateOnly(task.deadline);

  return `
    <div class="task-card" id="card-${task.id}">
      <div class="task-card-body">
        <div class="task-info">
          <div class="task-meta">
            <span class="status-tag status-${statusClass}">${status} ${xpLabel}</span>
            <span class="task-subject">${task.subject}</span>
          </div>
          <div class="task-title">${task.title}</div>
          <div class="task-desc">${task.description || ''}</div>
          <div class="task-chips">
            <div class="task-chip">📅 Deadline: ${deadlineLabel}</div>
            <div class="task-chip">👥 ${task.submissions} sudah mengumpulkan</div>
          </div>
        </div>
        <div class="upload-area-wrap">
          <div class="upload-area" id="upload-${task.id}">
            <input type="file" id="file-${task.id}" class="hidden" />
            <div id="upload-content-${task.id}">
              <div class="upload-icon">⬆️</div>
              <div class="upload-label">Pilih File</div>
              <div class="upload-sublabel">PDF, ZIP, Max 10MB</div>
            </div>
          </div>
          <button 
            id="submit-btn-${task.id}" 
            class="submit-btn disabled" 
            disabled
            onclick="handleSubmit('${task.id}')"
          >
            Kumpulkan ✓
          </button>
        </div>
      </div>
      <div class="task-progress">
        <div class="task-progress-fill ${status === 'Late' ? 'late' : ''}" id="progress-${task.id}"></div>
      </div>
    </div>
  `;
}

function handleFileSelect(taskId, file) {
  const uploadContent = document.getElementById(`upload-content-${taskId}`);
  const submitBtn = document.getElementById(`submit-btn-${taskId}`);
  const uploadArea = document.getElementById(`upload-${taskId}`);
  const status = getTaskStatus(state.tasks.find(t => t.id === taskId)?.deadline || '');

  if (uploadContent) {
    uploadContent.innerHTML = `
      <div class="upload-checkmark">✅</div>
      <div class="upload-filename">${file.name}</div>
      <div class="upload-cancel" onclick="cancelFile('${taskId}'); event.stopPropagation();">Batal</div>
    `;
  }

  if (uploadArea) uploadArea.classList.add('has-file');

  if (submitBtn) {
    submitBtn.className = 'submit-btn active';
    submitBtn.disabled = false;
    submitBtn.innerHTML = status === 'Late' ? 'Kumpulkan (Terlambat)' : 'Kumpulkan ✓';
    submitBtn.setAttribute('data-file', file.name);
  }
}

function cancelFile(taskId) {
  const uploadContent = document.getElementById(`upload-content-${taskId}`);
  const submitBtn = document.getElementById(`submit-btn-${taskId}`);
  const uploadArea = document.getElementById(`upload-${taskId}`);
  const fileInput = document.getElementById(`file-${taskId}`);

  if (uploadContent) {
    uploadContent.innerHTML = `
      <div class="upload-icon">⬆️</div>
      <div class="upload-label">Pilih File</div>
      <div class="upload-sublabel">PDF, ZIP, Max 10MB</div>
    `;
  }
  if (uploadArea) uploadArea.classList.remove('has-file');
  if (fileInput) fileInput.value = '';
  if (submitBtn) {
    submitBtn.className = 'submit-btn disabled';
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Kumpulkan ✓';
  }
}

function handleSubmit(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;
  const status = getTaskStatus(task.deadline);
  const submitBtn = document.getElementById(`submit-btn-${taskId}`);
  const progressBar = document.getElementById(`progress-${taskId}`);

  // Uploading state
  if (submitBtn) { submitBtn.className = 'submit-btn uploading'; submitBtn.innerHTML = '⏳ Uploading...'; submitBtn.disabled = true; }
  if (progressBar) progressBar.classList.add('uploading');

  setTimeout(() => {
    // Remove task
    state.tasks = state.tasks.filter(t => t.id !== taskId);

    // XP
    const xpGain = XP_RULES[status] || 0;
    addXP(xpGain);
    const xpMsg = `${xpGain >= 0 ? '+' : ''}${xpGain} XP untuk submit ${status}!`;
    showToast(xpMsg, 'xp');

    // Confetti for early
    if (status === 'Early' && typeof confetti !== 'undefined') {
      confetti({ particleCount: 100, spread: 60, origin: { y: 0.7 }, colors: ['#6366f1','#a855f7'] });
    }

    // Re-render
    renderTaskList();
    // Update XP bar
    const xpBar = document.getElementById('xp-bar');
    if (xpBar) {
      const nextLevel = state.user.level * 500;
      const prog = Math.min((state.user.xp / nextLevel) * 100, 100);
      xpBar.style.width = prog + '%';
    }
    // Update leaderboard me xp
    const lbMeXp = document.querySelector('.lb-item.me .lb-xp-num');
    if (lbMeXp) lbMeXp.textContent = state.user.xp;
  }, 1500);
}

// ===================== DOSEN DASHBOARD =====================
function renderDosenDashboard() {
  const totalSubmissions = state.tasks.reduce((a, t) => a + t.submissions, 0);
  const activeTasks = state.tasks.filter(t => new Date(t.deadline) > new Date()).length;

  const el = document.getElementById('dashboard-dosen');
  el.innerHTML = `
    <div class="dosen-grid">
      <!-- Header -->
      <div class="dosen-header">
        <div class="dosen-header-text">
          <h1>Dashboard Dosen</h1>
          <p>Kelola tugas dan pantau progress mahasiswa anda.</p>
        </div>
        <button class="btn-gradient" onclick="openModal()">➕ Tugas Baru</button>
      </div>

      <!-- Stats -->
      <div class="dosen-stats">
        <div class="dosen-stat indigo">
          <div class="dosen-stat-label">Total Submission</div>
          <div class="dosen-stat-value" id="dosen-total-sub">${totalSubmissions}</div>
          <div class="dosen-stat-sub">↑ 8% dari bulan lalu</div>
        </div>
        <div class="dosen-stat emerald">
          <div class="dosen-stat-label">On-Time %</div>
          <div class="dosen-stat-value">92%</div>
          <div class="dosen-stat-sub">Sangat baik!</div>
        </div>
        <div class="dosen-stat rose">
          <div class="dosen-stat-label">Keterlambatan</div>
          <div class="dosen-stat-value">8%</div>
          <div class="dosen-stat-sub">↓ 2% dari minggu lalu</div>
        </div>
        <div class="dosen-stat amber">
          <div class="dosen-stat-label">Tugas Aktif</div>
          <div class="dosen-stat-value" id="dosen-active-tasks">${activeTasks}</div>
          <div class="dosen-stat-sub">Sedang berjalan</div>
        </div>
      </div>

      <!-- Main -->
      <div class="dosen-main">
        <!-- Table -->
        <div class="table-section">
          <div class="table-header">
            <div class="table-title">📄 Daftar Tugas</div>
          </div>
          <div style="overflow-x:auto">
            <table class="tasks-table">
              <thead>
                <tr>
                  <th>Nama Tugas</th>
                  <th>Deadline</th>
                  <th>Submission</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody id="dosen-task-tbody">
                ${renderDosenTableRows()}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Top Performers -->
        <div class="top-perf">
          <div class="perf-title">📈 Top Performance</div>
          <div class="perf-card">
            <div class="perf-desc">Mahasiswa dengan tingkat ketepatan waktu tertinggi.</div>
            <div class="perf-list">
              ${TOP_PERF.map((m, i) => `
                <div class="perf-item">
                  <div class="perf-left">
                    <span class="perf-rank">0${i+1}</span>
                    <img src="${m.avatar}" class="perf-avatar" alt="" />
                    <span class="perf-name">${m.name}</span>
                  </div>
                  <span class="perf-score">${m.score}%</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDosenTableRows() {
  if (state.tasks.length === 0) {
    return `<tr><td colspan="5" style="text-align:center;padding:32px;color:#94a3b8;font-weight:600;">Belum ada tugas. Buat tugas baru!</td></tr>`;
  }
  return state.tasks.map(task => {
    const isExpired = new Date() > new Date(task.deadline);
    const subPercent = Math.min((task.submissions / 100) * 100, 100);
    return `
      <tr>
        <td>
          <div class="table-task-name">${task.title}</div>
          <div class="table-task-sub">${task.subject}</div>
        </td>
        <td>
          <div class="table-deadline">📅 ${formatDatetime(task.deadline)}</div>
        </td>
        <td class="table-sub-bar">
          <div class="table-sub-num">${task.submissions}</div>
          <div class="sub-track"><div class="sub-fill" style="width:${subPercent}%"></div></div>
        </td>
        <td>
          <span class="status-badge ${isExpired ? 'closed' : 'active'}">${isExpired ? 'CLOSED' : 'ACTIVE'}</span>
        </td>
        <td>
          <button class="table-action" title="Detail">→</button>
        </td>
      </tr>
    `;
  }).join('');
}

// ===================== MODAL (DOSEN) =====================
function openModal() {
  document.getElementById('f-title').value = '';
  document.getElementById('f-subject').value = '';
  document.getElementById('f-deadline').value = '';
  document.getElementById('f-desc').value = '';
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal(e) {
  if (e.target === document.getElementById('modal-overlay')) {
    document.getElementById('modal-overlay').classList.add('hidden');
  }
}

function submitNewTask() {
  const title = document.getElementById('f-title').value.trim();
  const subject = document.getElementById('f-subject').value.trim();
  const deadline = document.getElementById('f-deadline').value;
  const desc = document.getElementById('f-desc').value.trim();

  if (!title || !deadline) {
    showToast('Nama tugas dan deadline wajib diisi!', 'info');
    return;
  }

  const newTask = {
    id: `task-${Date.now()}`,
    title,
    subject: subject || 'Umum',
    deadline: new Date(deadline).toISOString(),
    description: desc,
    submissions: 0
  };

  state.tasks.unshift(newTask);
  document.getElementById('modal-overlay').classList.add('hidden');
  showToast('Tugas baru berhasil dipublish! 🚀', 'success');

  // Re-render dosen dashboard
  const tbody = document.getElementById('dosen-task-tbody');
  if (tbody) tbody.innerHTML = renderDosenTableRows();

  const activeTasks = state.tasks.filter(t => new Date(t.deadline) > new Date()).length;
  const totalSub = state.tasks.reduce((a, t) => a + t.submissions, 0);
  const activeEl = document.getElementById('dosen-active-tasks');
  const subEl = document.getElementById('dosen-total-sub');
  if (activeEl) activeEl.textContent = activeTasks;
  if (subEl) subEl.textContent = totalSub;
}
