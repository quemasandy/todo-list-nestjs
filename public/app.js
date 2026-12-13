import { request } from './api.js';

const list = document.querySelector('#tasks');
const title = document.querySelector('#title');
const filters = document.querySelectorAll('[data-filter]');
const editor = document.querySelector('#editor');
const newTitle = document.querySelector('#new-title');
const confirmation = document.querySelector('#confirmation');
const alert = document.querySelector('#error');
let tasks = [];
let filter = '';

// Evita que dos acciones simultáneas se muestren en el orden equivocado.
async function run(action) {
  const controls = document.querySelectorAll(
    'main button, li input, dialog .primary',
  );
  for (const control of controls) control.disabled = true;
  const error = editor.open ? editor.querySelector('[role=alert]') : alert;
  error.hidden = true;
  try {
    await action();
  } catch (problem) {
    error.textContent =
      problem instanceof TypeError
        ? 'No se pudo conectar con NestJS. Revisa el servidor e intenta de nuevo.'
        : problem.message;
    error.hidden = false;
  } finally {
    for (const control of controls) control.disabled = false;
  }
}

function render() {
  list.replaceChildren();
  for (const task of tasks) {
    const row = document.querySelector('#row').content.cloneNode(true);
    row.querySelector('span').textContent = task.title;
    const checkbox = row.querySelector('input');
    checkbox.checked = task.completed;
    checkbox.onchange = () => {
      const completed = checkbox.checked;
      checkbox.checked = task.completed;
      run(() => update(task.id, { completed }));
    };
    row.querySelector('.edit').onclick = () => run(() => edit(task.id));
    row.querySelector('.delete').onclick = () => confirmDelete(task);
    list.append(row);
  }

  for (const button of filters) {
    button.setAttribute('aria-pressed', button.dataset.filter === filter);
  }
  const emptyTitles = {
    '': 'Aún no hay tareas',
    true: 'Aún no hay tareas completadas',
    false: 'No hay tareas pendientes',
  };
  document.querySelector('#empty').hidden = tasks.length > 0;
  document.querySelector('#empty-title').textContent = emptyTitles[filter];
  document.querySelector('#example').hidden = filter !== '';
  document.querySelector('#count').textContent =
    tasks.length === 1 ? '1 tarea' : `${tasks.length} tareas`;
}

async function load(nextFilter) {
  const query = nextFilter ? '?completed=' + nextFilter : '';
  tasks = await request('GET', '/tasks' + query);
  filter = nextFilter;
  render();
}

async function create(text) {
  // Toda tarea nueva es pendiente. Si solo se ven las completadas, cambia la vista.
  if (filter === 'true') await load('');
  const task = await request('POST', '/tasks', { title: text });
  tasks.unshift(task);
  render();
}

async function update(id, changes) {
  const saved = await request('PATCH', '/tasks/' + id, changes);
  tasks = tasks.map((task) => (task.id === id ? saved : task));
  if (filter) tasks = tasks.filter((task) => String(task.completed) === filter);
  render();
}

async function edit(id) {
  const task = await request('GET', '/tasks/' + id);
  newTitle.value = task.title;
  editor.querySelector('[role=alert]').hidden = true;
  editor.showModal();
  newTitle.select();
  document.querySelector('#edit-form').onsubmit = (event) => {
    event.preventDefault();
    run(async () => {
      await update(id, { title: newTitle.value });
      editor.close();
    });
  };
}

function confirmDelete(task) {
  document.querySelector('#delete-name').textContent = task.title;
  confirmation.showModal();
  document.querySelector('#confirm-delete').onclick = () => {
    confirmation.close();
    run(async () => {
      await request('DELETE', '/tasks/' + task.id);
      tasks = tasks.filter((item) => item.id !== task.id);
      render();
    });
  };
}

document.querySelector('#create').onsubmit = (event) => {
  event.preventDefault();
  run(async () => {
    await create(title.value);
    title.value = '';
    title.focus();
  });
};
for (const button of filters) {
  button.onclick = () => run(() => load(button.dataset.filter));
}
document.querySelector('#example').onclick = () =>
  run(() => create('Explorar el controlador de tareas'));
document.querySelector('#invalid').onclick = () =>
  run(() => request('POST', '/tasks', { title: '' }));
document.querySelector('#guide-open').onclick = () =>
  document.querySelector('#guide').showModal();
for (const button of document.querySelectorAll('[data-close]')) {
  button.onclick = () => button.closest('dialog').close();
}

await run(() => load(''));
