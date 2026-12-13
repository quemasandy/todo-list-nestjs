import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity.js';
import type { CreateTaskDto, UpdateTaskDto } from './tasks.schemas.js';

// Solo estos campos se envían al cliente, incluso si la tabla crece.
function toTaskResponse({ id, title, completed }: Task) {
  return { id, title, completed };
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private readonly repository: Repository<Task>,
  ) {}

  async create({ title }: CreateTaskDto) {
    const task = await this.repository.save({ title, completed: false });
    return toTaskResponse(task);
  }

  async findAll(completed?: boolean) {
    const tasks = await this.repository.find({
      where: completed === undefined ? {} : { completed },
      order: { id: 'DESC' },
    });
    return tasks.map(toTaskResponse);
  }

  async findOne(id: number) {
    const task = await this.repository.findOneBy({ id });
    if (!task) {
      throw new NotFoundException(`No existe la tarea ${id}.`);
    }
    return toTaskResponse(task);
  }

  async update(id: number, changes: UpdateTaskDto) {
    // PATCH conserva los campos omitidos y nunca crea una fila nueva.
    const result = await this.repository.update(id, changes);
    if (!result.affected) {
      throw new NotFoundException(`No existe la tarea ${id}.`);
    }
    return this.findOne(id);
  }

  async remove(id: number) {
    const result = await this.repository.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`No existe la tarea ${id}.`);
    }
  }
}
