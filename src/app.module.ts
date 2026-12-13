import { existsSync } from 'node:fs';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateTasks1797000000000 } from './migrations/1797000000000-create-tasks.js';
import { TasksModule } from './tasks/tasks.module.js';

if (existsSync('.env')) {
  process.loadEnvFile();
}

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: process.env.TASKS_DB ?? 'tasks.sqlite',
      autoLoadEntities: true,
      migrations: [CreateTasks1797000000000],
      migrationsRun: true,
      retryAttempts: 1,
    }),
    TasksModule,
  ],
})
export class AppModule {}
