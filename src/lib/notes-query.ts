import { queryOptions } from '@tanstack/react-query';
import { listNotes } from './notes.functions';
import type { NotesFilter } from './notes-schema';
export const notesOptions = (page = 0, filter: NotesFilter = 'all') => queryOptions({
  queryKey: ['notes', page, filter],
  queryFn: () => listNotes({ data: { page, filter } }),
});
