let tasks  = JSON.parse(localStorage.getItem('taskly_tasks') || '[]');
let filter = 'all';

function save() {
  localStorage.setItem('taskly_tasks', JSON.stringify(tasks));
}

function addTask() {
  const input = document.getElementById('task-input');
  const text  = input.value.trim();
  if (!text) { input.focus(); return; }
  tasks.unshift({ id: Date.now(), text, done: false });
  save();
  render();
  input.value = '';
  input.focus();
}

function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); render(); }
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
}

function setFilter(f, btn) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render();
}

function render() {
  const list     = document.getElementById('task-list');
  const empty    = document.getElementById('empty-state');
  const emptyMsg = document.getElementById('empty-msg');
  const statsEl  = document.getElementById('stats');
  const clearRow = document.getElementById('clear-row');

  const visible = tasks.filter(t => {
    if (filter === 'active')    return !t.done;
    if (filter === 'completed') return t.done;
    return true;
  });

  // Stats
  const total   = tasks.length;
  const done    = tasks.filter(t => t.done).length;
  const pending = total - done;
  statsEl.textContent = total === 0
    ? 'No tasks yet'
    : `${pending} remaining · ${done} done`;

  // Clear completed button
  clearRow.style.display = done > 0 ? 'flex' : 'none';

  // Render tasks
  list.innerHTML = '';
  if (visible.length === 0) {
    empty.style.display = 'flex';
    if (filter === 'active')         emptyMsg.textContent = 'No active tasks.';
    else if (filter === 'completed') emptyMsg.textContent = 'No completed tasks yet.';
    else                             emptyMsg.textContent = 'Add your first task above.';
  } else {
    empty.style.display = 'none';
    visible.forEach(t => {
      const li = document.createElement('li');
      li.className = 'task-item' + (t.done ? ' completed' : '');
      li.innerHTML = `
        <button class="check-btn ${t.done ? 'done' : ''}" onclick="toggleTask(${t.id})" aria-label="Toggle task"></button>
        <span class="task-text">${escHtml(t.text)}</span>
        <button class="del-btn" onclick="deleteTask(${t.id})" aria-label="Delete task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
          </svg>
        </button>`;
      list.appendChild(li);
    });
  }
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Enter key to add task
document.getElementById('task-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// Initial render
render();
