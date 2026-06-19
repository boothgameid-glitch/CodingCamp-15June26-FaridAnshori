document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. SISTEM JAM & GREETING DANYA
  // ==========================================
  let activeUsername = localStorage.getItem('dashboard-user') || 'Friend';
  
  function updateClock() {
    const now = new Date();
    
    // Tampilan Jam Digital
    document.getElementById('clock').textContent = now.toLocaleTimeString('en-US', { hour12: false });
    
    // Tampilan Tanggal
    document.getElementById('date').textContent = now.toLocaleDateString('en-US', { 
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' 
    });

    // Kalkulasi Greeting Otomatis
    const hours = now.getHours();
    let statusGreeting = "Good night";
    if (hours < 12) statusGreeting = "Good morning";
    else if (hours < 17) statusGreeting = "Good afternoon";
    else if (hours < 22) statusGreeting = "Good evening";

    document.getElementById('greeting').textContent = `${statusGreeting}, ${activeUsername}!`;
  }
  setInterval(updateClock, 1000);
  updateClock();

  // ==========================================
  // 2. SISTEM FOCUS TIMER
  // ==========================================
  let timerInterval = null;
  let timeRemaining = 25 * 60; 

  const timerDisplay = document.getElementById('timer-display');
  
  function formatTimerView(seconds) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    timerDisplay.textContent = `${mins}:${secs}`;
  }

  document.getElementById('timer-start').addEventListener('click', () => {
    if (timerInterval !== null) return;
    timerInterval = setInterval(() => {
      if (timeRemaining > 0) {
        timeRemaining--;
        formatTimerView(timeRemaining);
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        alert("Waktu fokus selesai!");
      }
    }, 1000);
  });

  document.getElementById('timer-stop').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
  });

  document.getElementById('timer-reset').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timeRemaining = 25 * 60;
    formatTimerView(timeRemaining);
  });

  // ==========================================
  // 3. SISTEM TO-DO LIST
  // ==========================================
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');

  document.getElementById('todo-add').addEventListener('click', () => {
    const taskText = todoInput.value.trim();
    if (!taskText) return;

    const li = document.createElement('li');
    li.innerHTML = `<span>${taskText}</span><button class="delete-btn">&times;</button>`;
    
    li.querySelector('.delete-btn').addEventListener('click', () => li.remove());
    todoList.appendChild(li);
    todoInput.value = '';
  });

  // ==========================================
  // 4. SISTEM QUICK LINKS
  // ==========================================
  const linkTitle = document.getElementById('link-title');
  const linkUrl = document.getElementById('link-url');
  const linksList = document.getElementById('links-list');

  document.getElementById('link-add').addEventListener('click', () => {
    const title = linkTitle.value.trim();
    let url = linkUrl.value.trim();

    if (!title || !url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url; 

    const li = document.createElement('li');
    li.innerHTML = `<a href="${url}" target="_blank">${title}</a><button class="delete-btn">&times;</button>`;
    
    li.querySelector('.delete-btn').addEventListener('click', () => li.remove());
    linksList.appendChild(li);
    
    linkTitle.value = '';
    linkUrl.value = '';
  });

  // ==========================================
  // 5. SISTEM TOGGLE THEME INTERAKTIF
  // ==========================================
  const themeBtn = document.getElementById('theme-toggle-btn');
  const savedTheme = localStorage.getItem('dashboard-theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('dashboard-theme', newTheme);
  });

  // ==========================================
  // 6. CONTROL MODAL SETTINGS
  // ==========================================
  const settingsBtn = document.getElementById('settings-btn');
  const settingsModal = document.getElementById('settings-modal');
  const modalOverlay = document.getElementById('modal-overlay');
  const settingsClose = document.getElementById('settings-close');
  const usernameInput = document.getElementById('username-input');
  const saveSettingsBtn = document.getElementById('save-settings-btn');

  settingsBtn.addEventListener('click', () => {
    usernameInput.value = activeUsername; 
    settingsModal.classList.add('show');
    modalOverlay.classList.add('show');
  });

  function closeModal() {
    settingsModal.classList.remove('show');
    modalOverlay.classList.remove('show');
  }

  settingsClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', closeModal);

  saveSettingsBtn.addEventListener('click', () => {
    const newName = usernameInput.value.trim();
    if (newName) {
      activeUsername = newName;
      localStorage.setItem('dashboard-user', newName);
      updateClock(); 
    }
    closeModal();
  });
});
