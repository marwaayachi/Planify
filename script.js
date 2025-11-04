/*
  script.js - To-Do List vanilla JS
  Fonctionnalités :
  - ajout, suppression
  - marquer comme terminée
  - filtres (all, active, completed)
  - compteur
  - persistence via localStorage
*/

/* ---------- Constantes DOM ---------- */
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const listEl = document.getElementById('task-list');
const tasksLeftEl = document.getElementById('tasks-left');
const filterButtons = document.querySelectorAll('.filter-btn');
const errorMsg = document.getElementById('error-msg');
const clearCompletedBtn = document.getElementById('clear-completed');
const clearAllBtn = document.getElementById('clear-all');

/* ---------- Etat de l'application ---------- */

let tasks = [];            // tableau d'objets tache
let currentFilter = 'all'; // 'all' | 'active' | 'completed'

/* ---------- Helpers ---------- */

// Génère un id unique basé sur timestamp + random pour chaque tache
function generateId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
}

// Formatte la date en texte lisible (date crétion du tache)
function formatDate(ts) {
  const d = new Date(ts);
  return d.toLocaleString();
}

/* ---------- localStorage ---------- */

const STORAGE_KEY = 'todo.tasks';

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  console.log(raw);

  if(!raw) return [];
  try {
    return JSON.parse(raw); // Convertit le texte JSON → tableau JavaScript d’objets
  } catch (e) {
    console.error('Erreur parse localStorage', e);
    return [];
  }
}

/* ---------- Render ---------- */

function render() {
  //filtrage
  let visible = tasks; // tableau temporaire
  if (currentFilter === 'active') visible = tasks.filter(t => !t.terminee);    // Conserve uniquement les tâches non cochées
  if (currentFilter === 'completed') visible = tasks.filter(t => t.terminee);  // Conserve uniquement les tâches cochées



// Compteur
const remaining = tasks.filter(t => !t.terminee).length;
tasksLeftEl.textContent = remaining;

// vider la liste
listEl.innerHTML = '';

// créer éléments
if (visible.length === 0) {
  const empty = document.createElement('p');
  empty.textContent = 'Aucune tache à afficher.';
  empty.style.color = '#666';
  listEl.append(empty);
  return;
}

visible.forEach(task => {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.terminee ? 'completed' : '');
  li.setAttribute('data-id', task.id);

   // checkbox + texte
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = !!task.terminee;
  checkbox.setAttribute('aria-label', 'Marquer la tache comme terminée');


  const meta = document.createElement('div');
  meta.className = 'meta';

  const textSpan = document.createElement('span');
  textSpan.className = 'text';
  textSpan.textContent = task.texte;

  const dateSpan = document.createElement('span');
  dateSpan.className = 'date';
  dateSpan.textContent = formatDate(task.date);

  meta.appendChild(textSpan);
  meta.appendChild(dateSpan);

  label.appendChild(checkbox);
  label.appendChild(meta);


  // actions (supprimer)
  const actions = document.createElement('div');
  actions.classList = 'task-actions';
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn small danger';
  deleteBtn.textContent = 'Supprimer';
  deleteBtn.setAttribute('aria-label', 'Supprimer la tâche');

  actions.appendChild(deleteBtn);

  li.appendChild(label);
  li.appendChild(actions);

  // évènements

  checkbox.addEventListener('change', () => {
    toggleTask(task.id);
  });

  deleteBtn.addEventListener('click', () => {
    deleteTask(task.id);
  });


  listEl.appendChild(li);

});
}

/* ---------- Actions CRUD ---------- */

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    errorMsg.hidden = false;
    return;
  }
  errorMsg.hidden = true;

  const newTask = {
    id: generateId(),
    texte: trimmed,
    terminee: false,
    date: Date.now()
  };

  tasks.unshift(newTask); // ajouter au début
  saveTasks();
  render();
  input.value = '';
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? {...t, terminee: !t.terminee} : t);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.terminee);
  saveTasks();
  render();
}

function clearAll() {
  if (!confirm('Confirmer la suppression de toutes les tâches ?')) return;
  tasks = [];
  saveTasks();
  render();
}


/* ---------- Filtres ---------- */

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach(btn => {
    const f = btn.dataset.filter;
    const active = f === filter;
    btn.classList.toggle('active', active);
  })
  render();
}

/* ---------- Initialisation & Écouteurs ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // charger tasks
  tasks = loadTasks();

  // rendu initial
  render();

  // ajout (form submit)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(input.value);
  });

  // ajout sur touche Entrée (inutile si form submit marche, mais ok)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTask(input.value);
    }
  });

  // filtres

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  // clear completed / all
  clearCompletedBtn.addEventListener('click', clearCompleted);
  clearAllBtn.addEventListener('click', clearAll);

  // cacher l'erreur si on tape quelque chose
  input.addEventListener('input', () => {
    if (input.value.trim()) errorMsg.hidden = true;
  });

});
