import { describe, expect, it } from 'vitest';
import { noteSchema, noteToggleSchema, noteIdSchema } from '@/lib/notes-schema';

describe('Notes de test', () => {
  it('accepte un texte et une date', () => {
    expect(noteSchema.parse({ text: '  Vérifier la chaîne  ', note_date: '2026-12-09' })).toEqual({ text: 'Vérifier la chaîne', note_date: '2026-12-09' });
  });
  it('refuse un texte vide', () => {
    expect(noteSchema.safeParse({ text: '   ', note_date: '2026-12-09' }).success).toBe(false);
  });
  it('refuse une date inexistante', () => {
    expect(noteSchema.safeParse({ text: 'Test', note_date: '2026-02-30' }).success).toBe(false);
  });
  it('permet de marquer une note comme faite ou non faite', () => {
    const id = 'a3c060b6-2165-408e-9454-43c6337baafd';
    expect(noteToggleSchema.parse({ id, done: true }).done).toBe(true);
    expect(noteToggleSchema.parse({ id, done: false }).done).toBe(false);
  });
  it('exige un identifiant valide pour supprimer une note', () => {
    expect(noteIdSchema.safeParse({ id: 'tout' }).success).toBe(false);
  });
});
