import { z } from 'zod';

const title = z.string().trim().min(1, 'Escribe un título.').max(120);

export const createTaskSchema = z.strictObject({ title });

export const updateTaskSchema = z
  .strictObject({
    title: title.optional(),
    completed: z.boolean().optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.completed !== undefined,
    'Envía title, completed o ambos.',
  );

// Los parámetros de la URL llegan como texto, incluso "false" y "1".
export const listTasksSchema = z.strictObject({
  completed: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
});

export const taskIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/, 'El id debe ser un entero positivo.')
  .transform(Number)
  .pipe(z.int().positive());

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
export type ListTasksDto = z.infer<typeof listTasksSchema>;
