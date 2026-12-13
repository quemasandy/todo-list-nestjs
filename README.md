# Aprende NestJS con una lista de tareas

La misma aplicación sirve una página en español y una API REST. Al usar la lista puedes ver el método HTTP, la ruta, el JSON y el método del controlador que NestJS seleccionó. Todo funciona en tu equipo.

## Inicio

Este proyecto usa NestJS 12 y se probó con Node.js 24 y Yarn 1. Si acabas de descargarlo, instala las dependencias una vez con `yarn install --frozen-lockfile`.

```bash
npm run start:dev
```

Abre [la lista de tareas](http://localhost:3000) en el navegador. El servidor se reinicia cuando guardas cambios en TypeScript. Para ver cambios en `public/`, recarga la página. Usa `Ctrl+C` para detener el servidor.

Para cambiar el puerto, escribe `PORT=3001` en un archivo `.env` junto a `package.json`. Reinicia el servidor y abre [http://localhost:3001](http://localhost:3001). Si ya definiste `PORT` en la terminal, ese valor tiene prioridad. Sin `PORT`, la aplicación usa el puerto 3000.

La lista es local y compartida por las pestañas que abras. No hay cuentas de usuario. SQLite crea `tasks.sqlite` en la raíz del proyecto y conserva tus tareas entre reinicios. Puedes cambiar el archivo con la variable `TASKS_DB` en el mismo `.env`.

## Tu primer experimento

1. Pulsa **Crear una tarea de ejemplo**. Compara las pestañas **Petición** y **Respuesta** del inspector. ¿De dónde salieron `id` y `completed`?
2. Marca la casilla. El navegador envió solo `{"completed": true}` mediante `PATCH`. Comprueba que el título sigue ahí.
3. Pulsa **Pendientes**. Observa el filtro `?completed=false` en la URL y el resultado de la consulta. Vuelve a **Todas** para ver la tarea.
4. Pulsa **Probar un error 400**. Se envía un título vacío. Nest ya sabe qué ruta corresponde, pero la validación detiene la petición antes de guardar nada.

En el móvil, **Ver respuesta** te lleva al inspector debajo de la lista.

## Sigue el recorrido de una petición

### 1. Cómo arranca Nest

- [main.ts](src/main.ts) crea la aplicación y abre el puerto local. [configure-app.ts](src/configure-app.ts) activa el pipe de validación y sirve la carpeta `public/`.
- [AppModule](src/app.module.ts) conecta SQLite con `TypeOrmModule.forRoot()` e importa [TasksModule](src/tasks/tasks.module.ts).
- `TasksModule` registra el controlador y su servicio. `TypeOrmModule.forFeature([Task])` permite inyectar el repositorio de tareas.

**Busca el constructor de `TasksController`.** Pide un `TasksService`. Nest crea el servicio, le entrega el repositorio y después lo pasa al controlador. Eso es la inyección de dependencias. Verás cómo cambiar el repositorio por uno simulado en la [prueba del servicio](src/tasks/tasks.service.spec.ts).

Los archivos fuente son TypeScript. Los imports relativos terminan en `.js` porque apuntan a los módulos que ejecuta Node después de compilar.

### 2. Qué pasa al crear una tarea

| Paso | Dónde mirarlo | Qué ocurre con `POST /tasks` |
| --- | --- | --- |
| Ruta | [tasks.controller.ts](src/tasks/tasks.controller.ts) | `@Controller('tasks')` y `@Post()` indican qué método corresponde a la petición. |
| Interceptor | [handler.interceptor.ts](src/tasks/handler.interceptor.ts) | Añade el nombre de ese método a la cabecera `X-Nest-Handler` que usa el inspector. `next.handle()` deja continuar la petición. |
| Validación | [tasks.schemas.ts](src/tasks/tasks.schemas.ts) | El pipe aplica el esquema de `@Body()`, quita los espacios de los extremos y verifica la longitud del título. |
| Controlador | [TasksController.create](src/tasks/tasks.controller.ts) | Recibe los datos validados y llama al servicio. |
| Servicio | [TasksService.create](src/tasks/tasks.service.ts) | Establece `completed: false` y pide al repositorio que guarde la tarea. |
| Persistencia | [task.entity.ts](src/tasks/task.entity.ts) | TypeORM relaciona la clase `Task` con la tabla `tasks`. SQLite genera el id. La [migración inicial](src/migrations/1797000000000-create-tasks.ts) crea la tabla al arrancar por primera vez. |
| Respuesta | [tasks.service.ts](src/tasks/tasks.service.ts) | `toTaskResponse` selecciona los campos públicos. Nest convierte el resultado en JSON y responde con `201 Created`. |

Un **DTO** (objeto de transferencia de datos) describe los datos que cruzan la API. Aquí Zod valida los datos cuando llega la petición y `z.infer` obtiene el tipo para TypeScript del mismo esquema. Por ejemplo, el cliente puede enviar `title` al crear una tarea y cambiar `completed` al actualizarla. El servidor siempre decide el id.

Un **pipe** valida o transforma un valor antes de entregarlo al método del controlador. Busca en [tasks.schemas.ts](src/tasks/tasks.schemas.ts) cómo se transforma cada valor.

| Decorador | De dónde sale el dato | Ejemplo |
| --- | --- | --- |
| `@Body()` | Cuerpo JSON | El título `"  Leer  "` queda en `"Leer"`. |
| `@Param('id')` | Segmento de la ruta | En `/tasks/7`, el texto `"7"` pasa a ser el número `7`. |
| `@Query()` | Parámetros tras el signo `?` | En `/tasks?completed=false`, el texto `"false"` pasa a ser el booleano `false`. |

Para profundizar, consulta las guías oficiales de [validación en NestJS](https://docs.nestjs.com/application/validation) e [integración con TypeORM](https://docs.nestjs.com/data/typeorm).

### 3. Comprueba la API desde una terminal

| Acción | Ruta | Datos | Éxito |
| --- | --- | --- | --- |
| Crear | `POST /tasks` | `{"title":"Leer sobre NestJS"}` | 201 |
| Listar | `GET /tasks` | Primero las más recientes | 200 |
| Filtrar | `GET /tasks?completed=false` | Usa `true` para las completadas | 200 |
| Consultar una | `GET /tasks/:id` | Id entero positivo | 200 |
| Editar | `PATCH /tasks/:id` | `{"title":"Leer sobre pipes"}`, `{"completed":true}` o ambos campos | 200 |
| Eliminar | `DELETE /tasks/:id` | Sin cuerpo | 204 |

El título debe tener de 1 a 120 caracteres después de recortar espacios. Un campo desconocido, un valor `null` o un `PATCH` vacío producen un `400`. Un id válido que no existe produce un `404`.

Con el servidor activo, crea una tarea en otra terminal. La opción `-i` muestra las cabeceras, incluida `X-Nest-Handler`.

```bash
curl -i http://localhost:3000/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Practicar con curl"}'
```

Cambia `1` por el id que recibiste y comprueba el resultado.

```bash
curl -i -X PATCH http://localhost:3000/tasks/1 \
  -H 'Content-Type: application/json' \
  -d '{"completed":true}'

curl -i 'http://localhost:3000/tasks?completed=true'
```

Recarga la página para ver los cambios hechos desde la terminal. El código del navegador está separado en [app.js](public/app.js) para la lista y [api.js](public/api.js) para las peticiones y el inspector.

## Pruebas y ejercicios

| Comando | Qué comprueba |
| --- | --- |
| `npm test` | [Vitest y un repositorio simulado](src/tasks/tasks.service.spec.ts) aíslan las reglas del servicio. |
| `npm run test:e2e` | [Supertest](test/tasks.e2e-spec.ts) envía peticiones a la app con una base SQLite en memoria para cada prueba. Tus tareas se mantienen intactas. |
| `npm run lint` | Revisa el código TypeScript con Oxlint. |
| `npm run build` | Compila la aplicación en `dist/`. |

Prueba estos cambios de uno en uno.

1. **Orden**. Cambia `DESC` por `ASC` en `findAll`. Crea dos tareas, recarga y comprueba qué prueba detecta el cambio. Restaura el orden original.
2. **Validación**. Escribe una prueba HTTP que acepte un título de exactamente 120 caracteres. Compárala con el caso de 121. ¿Dónde se define el límite?
3. **Una ruta nueva**. Añade `GET /tasks/count` para devolver `{"total": 3}` cuando haya tres tareas. Declara `@Get('count')` antes de `@Get(':id')` para que Express reconozca la ruta fija. Delega el recuento al servicio con `repository.count()` y prueba una lista vacía y otra con datos.
