'use strict';
const STORAGE_KEY = 'taskflow.tasks.v1';
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const count = document.getElementById('count');
const empty = document.getElementById('empty');
const status = document.getElementById('status');
let tasks = [];

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) tasks = saved.filter(t => t && typeof t.id === 'string' && typeof t.text === 'string' && typeof t.done === 'boolean');
  } catch (error) { status.textContent = 'Could not load saved tasks in this browser.'; }
}
function saveTasks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
  catch (error) { status.textContent = 'Browser storage is unavailable; changes may not persist.'; }
}
function update() { saveTasks(); render(); }
function button(label, action, className = '') {
  const el = document.createElement('button');
  el.type = 'button'; el.textContent = label; el.className = className;
  el.addEventListener('click', action); return el;
}
function render() {
  list.replaceChildren();
  const completed = tasks.filter(t => t.done).length;
  count.textContent = `${completed} of ${tasks.length} completed`;
  empty.hidden = tasks.length > 0;
  tasks.forEach(task => {
    const row = document.createElement('li'); row.className = 'task' + (task.done ? ' done' : '');
    const check = document.createElement('input'); check.type = 'checkbox'; check.checked = task.done;
    check.setAttribute('aria-label', `Mark ${task.text} ${task.done ? 'incomplete' : 'complete'}`);
    check.addEventListener('change', () => { task.done = check.checked; update(); });
    const text = document.createElement('span'); text.className = 'task-text'; text.textContent = task.text;
    const actions = document.createElement('div'); actions.className = 'actions';
    const edit = button('Edit', () => {
      const field = document.createElement('input'); field.type = 'text'; field.className = 'edit-input'; field.maxLength = 120; field.value = task.text; field.setAttribute('aria-label', 'Edit task');
      const save = () => { const value = field.value.trim(); if (!value) { field.setCustomValidity('Enter a task.'); field.reportValidity(); return; } task.text = value; update(); };
      field.addEventListener('input', () => field.setCustomValidity(''));
      field.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') render(); });
      text.replaceWith(field); actions.replaceChildren(button('Save', save), button('Cancel', render)); field.focus();
    });
    const remove = button('Delete', () => { tasks = tasks.filter(t => t.id !== task.id); update(); }, 'delete');
    actions.append(edit, remove); row.append(check, text, actions); list.append(row);
  });
}
form.addEventListener('submit', event => {
  event.preventDefault(); const text = input.value.trim();
  if (!text) { input.setCustomValidity('Enter a task.'); input.reportValidity(); return; }
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  tasks.push({ id, text, done: false }); input.value = ''; update(); input.focus();
});
input.addEventListener('input', () => input.setCustomValidity(''));
loadTasks(); render();
