import { z } from 'zod';

export const noteSchema = z.object({
  text: z.string().trim().min(1, 'Écrivez une note de test.').max(1000, 'La note est limitée à 1 000 caractères.'),
  note_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choisissez une date valide.').refine((value) => {
    const date = new Date(`${value}T12:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && value >= '1900-01-01' && value <= '2100-12-31';
  }, 'Choisissez une date entre 1900 et 2100.'),
});
export const noteIdSchema = z.object({ id: z.uuid() });
export const noteToggleSchema = noteIdSchema.extend({ done: z.boolean() });
export const notesListSchema = z.object({ page: z.number().int().min(0).max(100000), filter: z.enum(['all', 'pending', 'done']) });
export type NotesFilter = z.infer<typeof notesListSchema>['filter'];
