(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const keys = { tasks: 'h4nn3sul.home.tasks.v2', note: 'h4nn3sul.home.note.v2' };
  const modules = [
    { title: 'news desk', hint: 'briefings and trusted sources', href: 'news.html', words: 'news briefing headlines sources' },
    { title: 'market watch', hint: 'charts and market sentiment', href: 'markets.html', words: 'markets bitcoin crypto charts' },
    { title: 'math lab', hint: 'functions, graphs and calculus', href: 'math.html', words: 'math maths calculator algebra graph' },
    { title: 'chemistry lab', hint: 'reactions and chemistry tools', href: 'chemistry.html', words: 'chem chemistry reactions' },
    { title: 'notes & everyday', hint: 'tasks, cards, utilities and backups', href: 'ops.html', words: 'notes tasks todo flashcards tools backup' }
  ];
  const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

  const clock = $('#liveClock');
  const dateLine = $('#todayLine');
  function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
    dateLine.textContent = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(now).toLowerCase() + ' / landau';
  }
  updateClock(); setInterval(updateClock, 1000);

  // Small local task list. Text is always inserted as text, never interpreted as markup.
  let tasks = read(keys.tasks, []);
  if (!Array.isArray(tasks)) tasks = [];
  const taskList = $('#taskList');
  function renderTasks() {
    taskList.replaceChildren();
    const open = tasks.filter(task => task && !task.done).length;
    $('#taskCount').textContent = open ? `${open} little ${open === 1 ? 'thing' : 'things'} to do` : 'a small list, just for you';
    if (!tasks.length) {
      const empty = document.createElement('li'); empty.className = 'task-empty'; empty.textContent = 'nothing urgent. leave a little space.'; taskList.append(empty); return;
    }
    tasks.forEach((task, index) => {
      if (!task || typeof task.text !== 'string') return;
      const row = document.createElement('li'); row.className = 'task-row' + (task.done ? ' done' : '');
      const checkbox = document.createElement('input'); checkbox.type = 'checkbox'; checkbox.checked = Boolean(task.done); checkbox.setAttribute('aria-label', `${task.done ? 'Reopen' : 'Complete'} ${task.text}`);
      checkbox.addEventListener('change', () => { tasks[index].done = checkbox.checked; write(keys.tasks, tasks); renderTasks(); });
      const label = document.createElement('span'); label.textContent = task.text;
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'delete-task'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remove ${task.text}`);
      remove.addEventListener('click', () => { tasks.splice(index, 1); write(keys.tasks, tasks); renderTasks(); });
      row.append(checkbox, label, remove); taskList.append(row);
    });
  }
  $('#taskForm').addEventListener('submit', event => {
    event.preventDefault(); const input = $('#taskInput'); const text = input.value.trim();
    if (!text) return;
    tasks.push({ text: text.slice(0, 120), done: false }); write(keys.tasks, tasks); input.value = ''; renderTasks(); input.focus();
  });
  renderTasks();
  const note = $('#quickNote'); note.value = read(keys.note, '') || '';
  let noteDelay;
  note.addEventListener('input', () => {
    $('#noteStatus').textContent = 'saving…'; clearTimeout(noteDelay);
    noteDelay = setTimeout(() => { $('#noteStatus').textContent = write(keys.note, note.value) ? 'saved on this device' : 'could not save · browser storage is full'; }, 250);
  });

  // Timer uses a deadline so it remains accurate if the tab sleeps in the background.
  let duration = 25 * 60, endsAt = 0, tick = 0;
  const readout = $('#timerReadout'), toggle = $('#timerToggle');
  function paintTimer() {
    const remaining = endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)) : duration;
    const minutes = Math.floor(remaining / 60), seconds = remaining % 60;
    readout.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    if (endsAt && remaining === 0) {
      endsAt = 0; duration = 0; clearInterval(tick); tick = 0; toggle.textContent = 'start again';
      $('#focusMessage').textContent = 'that was a good stretch. take a breath.';
      try { const Ctx = window.AudioContext || window.webkitAudioContext; if (Ctx) { const ctx = new Ctx(), oscillator = ctx.createOscillator(), gain = ctx.createGain(); oscillator.frequency.value = 660; gain.gain.value = 0.035; oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(); oscillator.stop(ctx.currentTime + 0.18); oscillator.onended = () => ctx.close(); } } catch { /* audio is optional */ }
    }
  }
  toggle.addEventListener('click', () => {
    if (endsAt) { duration = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)); endsAt = 0; clearInterval(tick); tick = 0; toggle.textContent = 'resume'; $('#focusMessage').textContent = 'paused whenever you need.'; paintTimer(); }
    else if (duration <= 0) { duration = 25 * 60; endsAt = Date.now() + duration * 1000; toggle.textContent = 'pause'; tick = setInterval(paintTimer, 250); }
    else { endsAt = Date.now() + duration * 1000; toggle.textContent = 'pause'; $('#focusMessage').textContent = 'one thing at a time.'; tick = setInterval(paintTimer, 250); }
  });
  $('#timerReset').addEventListener('click', () => { clearInterval(tick); tick = 0; endsAt = 0; duration = 25 * 60; toggle.textContent = 'start'; $('#focusMessage').textContent = 'make a little room to think'; document.querySelectorAll('.timer-presets button').forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.minutes) === 25))); paintTimer(); });
  document.querySelectorAll('.timer-presets button').forEach(button => button.addEventListener('click', () => {
    clearInterval(tick); tick = 0; endsAt = 0; duration = Number(button.dataset.minutes) * 60; toggle.textContent = 'start';
    document.querySelectorAll('.timer-presets button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    $('#focusMessage').textContent = button.dataset.minutes === '5' ? 'a little pause, then back to it.' : 'make a little room to think'; paintTimer();
  }));

  // Optional soft, synthesized pink noise. No recording, stream or network request.
  let audioContext, noiseSource, filter, gain, lfo, lfoGain;
  async function setSound(on) {
    const button = $('#soundToggle'), block = $('.sound-block');
    if (on) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) throw new Error('Audio unavailable');
        audioContext ||= new Ctx(); await audioContext.resume();
        if (!noiseSource) {
          const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate), data = buffer.getChannelData(0);
          let last = 0; for (let i = 0; i < data.length; i++) { const white = Math.random() * 2 - 1; last = (last + 0.025 * white) / 1.025; data[i] = last * 3.5; }
          noiseSource = audioContext.createBufferSource(); noiseSource.buffer = buffer; noiseSource.loop = true;
          filter = audioContext.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
          gain = audioContext.createGain(); gain.gain.value = 0;
          lfo = audioContext.createOscillator(); lfo.frequency.value = 0.12; lfoGain = audioContext.createGain(); lfoGain.gain.value = 0.008;
          lfo.connect(lfoGain); lfoGain.connect(gain.gain); noiseSource.connect(filter); filter.connect(gain); gain.connect(audioContext.destination); noiseSource.start(); lfo.start();
        }
        gain.gain.cancelScheduledValues(audioContext.currentTime); gain.gain.setTargetAtTime(0.018, audioContext.currentTime, 0.6);
        button.textContent = 'Ⅱ'; button.setAttribute('aria-label', 'Pause ambient sound'); button.setAttribute('aria-pressed', 'true'); $('#soundState').textContent = 'soft noise // playing'; block.classList.add('is-playing');
      } catch { $('#soundState').textContent = 'audio is unavailable here'; }
    } else {
      if (gain && audioContext) { gain.gain.cancelScheduledValues(audioContext.currentTime); gain.gain.setTargetAtTime(0, audioContext.currentTime, 0.2); }
      button.textContent = '▶'; button.setAttribute('aria-label', 'Play ambient sound'); button.setAttribute('aria-pressed', 'false'); $('#soundState').textContent = 'soft noise // off'; block.classList.remove('is-playing');
    }
  }
  $('#soundToggle').addEventListener('click', () => setSound($('#soundToggle').getAttribute('aria-pressed') !== 'true'));
  $('#soundWave').addEventListener('click', () => setSound($('#soundToggle').getAttribute('aria-pressed') !== 'true'));

  const dialog = $('#searchDialog'), searchInput = $('#searchInput'), results = $('#searchResults');
  function showResults(query = '') {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = modules.filter(module => words.every(word => `${module.title} ${module.hint} ${module.words}`.includes(word)));
    results.replaceChildren();
    matches.forEach((module, index) => {
      const link = document.createElement('a'); link.href = module.href; link.className = 'search-result';
      const title = document.createElement('span'); title.textContent = module.title;
      const hint = document.createElement('span'); hint.textContent = module.hint;
      link.append(title, hint); link.dataset.index = String(index); results.append(link);
    });
    if (!matches.length) { const empty = document.createElement('p'); empty.className = 'search-hint'; empty.textContent = 'no matching tool — try “math”, “notes” or “news”.'; results.append(empty); }
  }
  function openSearch(query = '') { showResults(query); searchInput.value = query; if (!dialog.open) dialog.showModal(); searchInput.focus(); searchInput.select(); }
  $('#commandForm').addEventListener('submit', event => { event.preventDefault(); openSearch($('#commandInput').value); });
  $('#closeSearch').addEventListener('click', () => dialog.close());
  searchInput.addEventListener('input', () => showResults(searchInput.value));
  searchInput.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); const first = results.querySelector('a'); if (first) location.href = first.href; } });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); } });
})();
