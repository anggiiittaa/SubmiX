const DEADLINE_TARGET = new Date('2026-04-08');
let userData = { xp: 1240, badges: ['🚀 Early Bird'] };

const initialTasks = [
    { id: 1, title: "Laporan Riset Market", subject: "Ekonomi", deadline: new Date('2026-04-15T23:59:59') },
    { id: 2, title: "Algoritma Struktur Data", subject: "IT", deadline: new Date('2026-04-11T23:59:59') },
    { id: 3, title: "Esai Sejarah Dunia", subject: "Sosial", deadline: new Date('2026-04-08T23:59:59') }
];

function init() {
    updateClock();
    setInterval(updateClock, 1000);
    renderTasks();
    renderLeaderboard();
    updateUI();
}

function updateClock() {
    const now = new Date();
    document.getElementById('live-clock').innerText = now.toLocaleString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
}

function renderTasks() {
    const container = document.getElementById('task-list');
    container.innerHTML = '';
    document.getElementById('task-count').innerText = `${initialTasks.length} Tasks Remaining`;

    initialTasks.forEach(task => {
        const div = document.createElement('div');
        div.className = 'card task-card';
        const now = new Date();
        const diffMs = task.deadline - now;
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        let status = "";
        let statusClass = "";

        if (diffDays > 1) {
            status = "Early";
            statusClass = "early";
        } else if (diffDays >= 0) {
            status = "On Time";
            statusClass = "ontime";
        } else {
            status = "Late";
            statusClass = "late";
        }
        div.innerHTML = `
            <div class="task-header">
                <div class="task-info">
                    <h4>${task.title}</h4>
                    <p class="task-meta">📅 Deadline: ${task.deadline.toLocaleDateString()} | ${task.subject}</p>
                </div>
                <span class="status-top ${statusClass}">${status}</span>
            </div>
            <div class="upload-row">
                <div class="upload-area" onclick="document.getElementById('file-${task.id}').click()">
                    <input type="file" id="file-${task.id}" style="display:none" onchange="updateFileStatus(${task.id})">
                    <span id="label-${task.id}">📁 Klik untuk pilih file</span>
                </div>
            </div>
            <button class="btn-submit" id="btn-${task.id}" onclick="submitTask(${task.id}, event)" disabled>
                Kumpulkan
            </button>
        `;
        container.appendChild(div);
    });
}

function updateFileStatus(id) {
    const input = document.getElementById(`file-${id}`);
    const label = document.getElementById(`label-${id}`);
    const btn = document.getElementById(`btn-${id}`);
    if(input.files.length > 0) {
        label.innerText = `✅ ${input.files[0].name}`;
        btn.disabled = false;
    }
}

function submitTask(id, event) {
    const taskIndex = initialTasks.findIndex(t => t.id === id);
    const task = initialTasks[taskIndex];
    
    // Hitung selisih hari
    const diffDays = Math.floor((task.deadline - new Date()) / (1000 * 60 * 60 * 24));
    
    let points = 5;
    let earnedBadge = "";

    // Logika Poin & Badge
    if (diffDays > 1) {
        points = 15;
        earnedBadge = "🚀 Early Bird";
    } else if (diffDays >= 0) {
        points = 10;
        earnedBadge = "🎯 On Time";
    } else {
        points = -10;
        earnedBadge = "🐢 Latecomer";
    }

    // Tambahkan XP
    userData.xp += points;

    // LOGIKA BADGE: Cek jika belum punya badge tersebut, maka tambahkan
    if (earnedBadge && !userData.badges.includes(earnedBadge)) {
        userData.badges.push(earnedBadge);
        showNotif(`Selamat! Kamu mendapatkan Badge: ${earnedBadge}`);
    }

    // Hapus tugas yang sudah dikerjakan
    initialTasks.splice(taskIndex, 1);
    
    showNotif(`Berhasil! Kamu dapat ${points} XP`);
    
    // UPDATE SEMUA UI
    updateUI(); 
    renderTasks();
    renderLeaderboard();
}

function renderBadges() {
    const badgeGrid = document.getElementById('badge-grid');
    if (!badgeGrid) return;

    badgeGrid.innerHTML = userData.badges.map(badge => `
        <div class="badge-item">
            <span class="badge-icon">${badge.split(' ')[0]}</span>
            <span class="badge-text">${badge.split(' ').slice(1).join(' ')}</span>
        </div>
    `).join('');
}

function updateUI() {
    const level = Math.floor(userData.xp / 1000) + 1;
    const progress = (userData.xp % 1000) / 10;
    
    document.getElementById('header-xp').innerText = userData.xp.toLocaleString();
    document.getElementById('header-level').innerText = level;
    document.getElementById('display-xp').innerText = `${userData.xp.toLocaleString()} XP`;
    document.getElementById('display-level').innerText = level;
    document.getElementById('xp-bar').style.width = `${progress}%`;
    document.getElementById('xp-to-next').innerText = 1000 - (userData.xp % 1000);

    // PENTING: Panggil fungsi render badges di sini
    renderBadges();
}

// Tambahkan pemanggilan renderBadges di init agar saat refresh data muncul
function init() {
    updateClock();
    setInterval(updateClock, 1000);
    renderTasks();
    renderLeaderboard();
    updateUI(); // Ini akan memanggil renderBadges
}

function showNotif(msg) {
    const container = document.getElementById('notif-container');
    const n = document.createElement('div');
    n.className = 'notif';
    n.innerText = msg;
    container.appendChild(n);
    setTimeout(() => n.remove(), 3000);
}

function renderLeaderboard() {
    const list = document.getElementById('leader-list');
    const data = [
        { name: "Alex Rivera", xp: 2450 },
        { name: "Sarah Jenkins", xp: 2100 },
        { name: "Anda", xp: userData.xp },
        { name: "Michael Chen", xp: 1150 }
    ].sort((a,b) => b.xp - a.xp);

    list.innerHTML = data.map((u, i) => `
        <div class="leader-item ${u.name === "Anda" ? 'you' : ''}">
            <span class="rank-box">${i==0?'🥇':i==1?'🥈':i==2?'🥉':i+1}</span>
            <span style="flex:1; font-weight:600">${u.name}</span>
            <span style="color:var(--primary); font-weight:800">${u.xp}</span>
        </div>
    `).join('');
}

init();