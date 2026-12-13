import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

describe('Tareas por HTTP', () => {
  let app: NestExpressApplication;
  let http: ReturnType<typeof request>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
    http = request(app.getHttpServer());
  });

  afterEach(async () => {
    await app.close();
  });

  it('sirve la lista y el inspector en la página de inicio', async () => {
    await http
      .get('/')
      .expect('Content-Type', /text\/html/)
      .expect(200)
      .expect(/Mis tareas/)
      .expect(/Inspector de API/);
  });

  it('crea, renombra, completa, reabre y elimina una tarea', async () => {
    const task = { id: 1, title: 'Leer', completed: false };
    await http
      .post('/tasks')
      .send({ title: '  Leer  ' })
      .expect('X-Nest-Handler', 'TasksController.create')
      .expect(201, task);
    await http.get('/tasks/1').expect(200, task);
    await http
      .patch('/tasks/1')
      .send({ title: 'Leer sobre pipes' })
      .expect(200);
    await http.patch('/tasks/1').send({ completed: true }).expect(200, {
      id: 1,
      title: 'Leer sobre pipes',
      completed: true,
    });
    await http.patch('/tasks/1').send({ completed: false }).expect(200);
    await http.get('/tasks?completed=true').expect(200, []);
    await http.delete('/tasks/1').expect(204, '');
    await http.get('/tasks/1').expect(404);
    await http.get('/tasks').expect(200, []);
  });

  it('filtra ambos estados y muestra primero la tarea más reciente', async () => {
    const a = { id: 1, title: 'Primera', completed: true };
    const b = { id: 2, title: 'Segunda', completed: false };
    await http.post('/tasks').send({ title: a.title }).expect(201);
    await http.post('/tasks').send({ title: b.title }).expect(201);
    await http.patch('/tasks/1').send({ completed: true }).expect(200);
    await http.get('/tasks').expect(200, [b, a]);
    await http.get('/tasks?completed=false').expect(200, [b]);
    await http.get('/tasks?completed=true').expect(200, [a]);
  });

  it('rechaza títulos inválidos y campos ajenos al DTO de creación', async () => {
    await http
      .post('/tasks')
      .send({ title: '   ' })
      .expect('X-Nest-Handler', 'TasksController.create')
      .expect(400);
    for (const title of [null, 12, 'a'.repeat(121)]) {
      await http.post('/tasks').send({ title }).expect(400);
    }
    await http
      .post('/tasks')
      .send({ title: 'Leer', completed: true })
      .expect(400);
    await http.get('/tasks').expect(200, []);
  });

  it('valida el cuerpo, el id y los filtros antes de consultar el servicio', async () => {
    for (const changes of [
      {},
      { completed: 'false' },
      { title: null },
      { id: 2 },
    ]) {
      await http.patch('/tasks/1').send(changes).expect(400);
    }
    await http.get('/tasks/abc').expect(400);
    await http.get('/tasks/0').expect(400);
    await http.get('/tasks?completed=otro').expect(400);
  });

  it('devuelve 404 al intentar modificar o eliminar una tarea inexistente', async () => {
    await http.patch('/tasks/9').send({ completed: true }).expect(404);
    await http.delete('/tasks/9').expect(404);
  });
});
