import { createServerFn } from '@tanstack/react-start';
import { noteSchema, noteIdSchema, noteToggleSchema, notesListSchema } from './notes-schema';

export const listNotes = createServerFn({ method: 'GET' }).inputValidator(notesListSchema).handler(async ({ data }) => {
  const { publicNotesClient } = await import('./notes.server');
  const client = publicNotesClient();
  let query = client.from('test_notes').select('id,text,note_date,done,created_at', { count: 'exact' });
  if (data.filter !== 'all') query = query.eq('done', data.filter === 'done');
  const [result, total, done] = await Promise.all([
    query.order('created_at', { ascending: false }).order('id', { ascending: false }).range(data.page * 10, data.page * 10 + 9),
    client.from('test_notes').select('id', { count: 'exact', head: true }),
    client.from('test_notes').select('id', { count: 'exact', head: true }).eq('done', true),
  ]);
  if (result.error || total.error || done.error) throw new Error('Impossible de charger les notes. Réessayez.');
  return { notes: result.data, count: result.count ?? 0, total: total.count ?? 0, done: done.count ?? 0 };
});
export const addNote = createServerFn({ method: 'POST' }).inputValidator(noteSchema).handler(async ({ data }) => {
  const { publicNotesClient } = await import('./notes.server');
  const { error } = await publicNotesClient().from('test_notes').insert(data);
  if (error) throw new Error('La note n’a pas pu être enregistrée. Réessayez.');
  return { success: true };
});
export const toggleNote = createServerFn({ method: 'POST' }).inputValidator(noteToggleSchema).handler(async ({ data }) => {
  const { publicNotesClient } = await import('./notes.server');
  const { error, data: rows } = await publicNotesClient().from('test_notes').update({ done: data.done }).eq('id', data.id).select('id');
  if (error || !rows?.length) throw new Error('La note n’a pas pu être modifiée.');
  return { success: true };
});
export const deleteNote = createServerFn({ method: 'POST' }).inputValidator(noteIdSchema).handler(async ({ data }) => {
  const { publicNotesClient } = await import('./notes.server');
  const { error, data: rows } = await publicNotesClient().from('test_notes').delete().eq('id', data.id).select('id');
  if (error || !rows?.length) throw new Error('La note n’a pas pu être supprimée.');
  return { success: true };
});
