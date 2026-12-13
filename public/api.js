// Este archivo solo se ocupa de HTTP y del inspector. La lista vive en app.js.
const lessons = {
  'TasksController.create':
    '@Body() recibe el título validado. El servicio guarda una tarea pendiente y Nest responde con 201.',
  'TasksController.findAll':
    '@Get() atiende la consulta. El servicio pide al repositorio las tareas, con las más recientes primero.',
  'TasksController.findOne':
    '@Param() toma el id de la ruta. El pipe lo convierte en número y el servicio busca esa tarea.',
  'TasksController.update':
    '@Patch() recibe el id y los campos que cambian. El servicio conserva el resto y devuelve la tarea actualizada.',
  'TasksController.remove':
    '@Delete() elimina la tarea. Con @HttpCode(204), Nest confirma la operación sin enviar un cuerpo.',
};

const tabs = document.querySelectorAll('[data-tab]');
let exchange = {};

function showBody(tab) {
  for (const button of tabs) {
    button.setAttribute('aria-pressed', button.dataset.tab === tab);
  }
  const content = exchange[tab];
  const empty =
    tab === 'request' ? 'Petición sin cuerpo' : 'Respuesta sin cuerpo';
  const code = document.querySelector('#json');
  code.textContent = JSON.stringify(content, null, 2) ?? empty;
  code.scrollTop = 0;
}

for (const button of tabs) {
  button.onclick = () => showBody(button.dataset.tab);
}

function inspect(method, path, response) {
  const handler = response.headers.get('X-Nest-Handler');
  document.querySelector('#method').textContent = method;
  document.querySelector('#path').textContent = path;
  const status = document.querySelector('#status');
  status.textContent = `${response.status} ${response.statusText}`;
  status.classList.toggle('failed', !response.ok);
  document.querySelector('#handler').textContent = handler
    ? handler + '()'
    : '';

  let lesson = lessons[handler];
  if (response.status === 400) {
    lesson =
      'Nest eligió esta ruta, pero el pipe rechazó la entrada antes de ejecutar el método. Compara la petición con el mensaje de error.';
  } else if (response.status === 404) {
    lesson =
      'El id es válido, pero el servicio no encontró la tarea. Nest convirtió NotFoundException en un 404.';
  } else if (path.includes('?completed=')) {
    lesson =
      '@Query() extrae el filtro de la URL. El pipe convierte el texto en un booleano y el repositorio filtra por estado.';
  }
  document.querySelector('#explanation').textContent = lesson ?? '';
  showBody('response');
}

export async function request(method, path, body) {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const data = response.status === 204 ? undefined : await response.json();
  exchange = { request: body, response: data };
  inspect(method, path, response);

  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(' ')
      : data.message;
    throw new Error(message || 'No se pudo procesar la petición.');
  }
  return data;
}
