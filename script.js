let currentTab = 'Personal';
let allTasks = JSON.parse(localStorage.getItem('pro_hub_tasks')) || [];
let themeColor = localStorage.getItem('pro_hub_theme') || '#6366f1';
let isFocusSession = true;

// App Setup
function setTheme(color) {
    themeColor = color;
    document.documentElement.style.setProperty('--theme', color);
    localStorage.setItem('pro_hub_theme', color);
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(pageId + '-page').classList.add('active');
    document.getElementById('nav-' + pageId).classList.add('active');
}

function updateClock() {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    document.getElementById('date-display').innerText = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase();
}

// Tasks Management
function switchList(tabName) {
    currentTab = tabName;
    document.getElementById('list-name').innerText = tabName.toUpperCase();
    document.querySelectorAll('.sub-tab').forEach(t => t.classList.toggle('active', t.innerText === tabName));
    renderTasks();
}

function renderTasks() {
    const container = document.getElementById('list-container');
    container.innerHTML = "";
    
    const filtered = allTasks
        .filter(t => t.category === currentTab)
        .sort((a,b) => b.priority - a.priority || a.completed - b.completed);

    const completedCount = filtered.filter(t => t.completed).length;
    document.getElementById('progress-fill').style.width = filtered.length ? (completedCount/filtered.length*100) + "%" : "0%";

    if (filtered.length > 0 && completedCount === filtered.length) {
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 }, colors: [themeColor] });
    }

    filtered.forEach(task => {
        const div = document.createElement('div');
        div.className = `task-item prio-${task.priority}`;
        div.innerHTML = `
            ${task.category === 'Daily' ? `<input type="checkbox" style="width:24px; height:24px; cursor:pointer; accent-color:var(--theme);" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id})">` : ''}
            <span class="task-text ${task.completed ? 'completed' : ''}" onclick="toggleTask(${task.id})">${task.text}</span>
            <button style="color:#ef4444; background:none; border:none; font-size:1.8rem; cursor:pointer; padding:0 10px;" onclick="deleteTask(${task.id})">×</button>
        `;
        container.appendChild(div);
    });
}

function addTask() {
    const input = document.getElementById('taskInput');
    const prio = document.getElementById('priorityInput').value;
    if (!input.value.trim()) return;
    
    allTasks.push({ 
        id: Date.now(), 
        text: input.value, 
        category: currentTab, 
        priority: parseInt(prio), 
        completed: false 
    });
    input.value = "";
    input.focus();
    saveData();
}

function toggleTask(id) {
    allTasks = allTasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
    saveData();
}

function deleteTask(id) {
    allTasks = allTasks.filter(t => t.id !== id);
    saveData();
}

function clearCompleted() {
    allTasks = allTasks.filter(t => !(t.category === currentTab && t.completed));
    saveData();
}

function saveData() {
    localStorage.setItem('pro_hub_tasks', JSON.stringify(allTasks));
    renderTasks();
}

// Timer & Ambient Audio
let timerInterval, timeLeft = 25 * 60, isRunning = false;

function toggleTimer() {
    const btn = document.getElementById('timer-btn');
    if (isRunning) { 
        clearInterval(timerInterval); 
        btn.innerText = "START"; 
    } else {
        timerInterval = setInterval(() => {
            if (timeLeft <= 0) { 
                clearInterval(timerInterval);
                isFocusSession = !isFocusSession;
                timeLeft = isFocusSession ? 25 * 60 : 5 * 60;
                document.getElementById('timer-status').innerText = isFocusSession ? "FOCUS MODE" : "BREAK TIME";
                alert(isFocusSession ? "Break over! Time to focus." : "Session complete! Enjoy your break.");
                resetTimer(); 
                return;
            }
            timeLeft--; 
            updateTimerDisplay();
        }, 1000);
        btn.innerText = "PAUSE";
    }
    isRunning = !isRunning;
}

function updateTimerDisplay() {
    const m = Math.floor(timeLeft/60), s = timeLeft%60;
    document.getElementById('timer-display').innerText = `${m}:${s.toString().padStart(2,'0')}`;
}

function resetTimer() { 
    clearInterval(timerInterval); 
    timeLeft = isFocusSession ? 25 * 60 : 5 * 60; 
    isRunning = false; 
    updateTimerDisplay(); 
    document.getElementById('timer-btn').innerText = "START"; 
}

function toggleRain() {
    const audio = document.getElementById('rain-audio');
    const btn = document.getElementById('rain-toggle');
    if (audio.paused) { audio.play(); btn.innerText = "🔇 Stop Audio"; }
    else { audio.pause(); btn.innerText = "🌧️ Ambient Rain"; }
}

// Backup Functions
function exportData() {
    navigator.clipboard.writeText(JSON.stringify(allTasks));
    alert("Backup copied! Paste it into a safe document.");
}

function importData() {
    const data = prompt("Paste your backup string here:");
    if (data) { 
        try {
            allTasks = JSON.parse(data); 
            saveData(); 
        } catch(e) {
            alert("Invalid backup data.");
        }
    }
}

function resetAllData() { 
    if(confirm("Permanently wipe all your tasks and settings?")) { 
        localStorage.clear(); 
        location.reload(); 
    } 
}

// Initialization
setInterval(updateClock, 1000);
updateClock();
setTheme(themeColor);
renderTasks();
document.getElementById('taskInput').addEventListener('keypress', (e) => e.key === 'Enter' && addTask());