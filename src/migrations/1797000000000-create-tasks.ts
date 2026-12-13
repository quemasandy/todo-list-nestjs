import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTasks1797000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      CREATE TABLE tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT 0
      )
    `);
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query('DROP TABLE tasks');
  }
}
