import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { HandlerInterceptor } from './handler.interceptor.js';
import {
  createTaskSchema,
  listTasksSchema,
  taskIdSchema,
  updateTaskSchema,
  type CreateTaskDto,
  type ListTasksDto,
  type UpdateTaskDto,
} from './tasks.schemas.js';
import { TasksService } from './tasks.service.js';

@Controller('tasks')
@UseInterceptors(HandlerInterceptor)
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Post()
  create(@Body({ schema: createTaskSchema }) data: CreateTaskDto) {
    return this.tasks.create(data);
  }

  @Get()
  findAll(@Query({ schema: listTasksSchema }) query: ListTasksDto) {
    return this.tasks.findAll(query.completed);
  }

  @Get(':id')
  findOne(@Param('id', { schema: taskIdSchema }) id: number) {
    return this.tasks.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: taskIdSchema }) id: number,
    @Body({ schema: updateTaskSchema }) data: UpdateTaskDto,
  ) {
    return this.tasks.update(id, data);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', { schema: taskIdSchema }) id: number) {
    return this.tasks.remove(id);
  }
}
