import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './task.entity.js';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  // Nest inyecta este doble de prueba en lugar de abrir una base de datos.
  const repository = {
    save: vi.fn(),
    find: vi.fn(),
    update: vi.fn(),
    findOneBy: vi.fn(),
  };
  let service: TasksService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getRepositoryToken(Task), useValue: repository },
      ],
    }).compile();
    service = module.get(TasksService);
  });

  it('crea una tarea pendiente y expone solo los campos públicos', async () => {
    const data = { title: 'Practicar NestJS', completed: false };
    repository.save.mockResolvedValue({ id: 7, ...data, internal: 'privado' });

    const task = await service.create({ title: data.title });

    expect(repository.save).toHaveBeenCalledWith(data);
    expect(task).toEqual({ id: 7, ...data });
  });

  it('distingue el filtro de pendientes de la ausencia de filtro', async () => {
    repository.find.mockResolvedValue([]);
    await service.findAll(false);
    expect(repository.find).toHaveBeenCalledWith({
      where: { completed: false },
      order: { id: 'DESC' },
    });
  });

  it('no intenta recuperar ni crear una tarea que ya se borró', async () => {
    repository.update.mockResolvedValue({ affected: 0 });
    await expect(service.update(7, { completed: true })).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.findOneBy).not.toHaveBeenCalled();
    expect(repository.save).not.toHaveBeenCalled();
  });
});
