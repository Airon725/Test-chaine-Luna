import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, CircleCheck, Database, GitBranch, ListChecks, LoaderCircle, Moon, Plus, StickyNote, Triangle, Trash2, Workflow } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { notesOptions } from '@/lib/notes-query';
import { addNote, toggleNote, deleteNote } from '@/lib/notes.functions';
import { noteSchema, type NotesFilter } from '@/lib/notes-schema';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Test Chaîne Luna — Journal de test' },
    { name: 'description', content: 'Vérifiez la chaîne AgentTask, Lovable et Vercel, et retrouvez vos notes de test dans un journal partagé.' },
    { property: 'og:title', content: 'Test Chaîne Luna — Journal de test' },
    { property: 'og:description', content: 'Une chaîne à vérifier, un journal pour garder le fil. Retrouvez et suivez vos notes de test.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(notesOptions()),
  component: Index,
  errorComponent: NotesError,
});

function NotesError() {
  const router = useRouter();
  return <main className="load-error"><Moon size={32} /><h1>Test Chaîne Luna</h1><p>Impossible de charger les notes pour le moment.</p><Button onClick={() => router.invalidate()}>Réessayer</Button></main>;
}

const steps = [
  { name: 'AgentTask', description: 'Point de départ', icon: Workflow, tone: 'agent' },
  { name: 'Lovable', description: 'Application & données', icon: GitBranch, tone: 'lovable' },
  { name: 'Vercel', description: 'Déploiement', icon: Triangle, tone: 'vercel' },
];

function Index() {
  const [checks, setChecks] = useState<boolean[]>([false, false, false]);
  const [text, setText] = useState('');
  const [date, setDate] = useState<Date>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState<NotesFilter>('all');
  const queryClient = useQueryClient();
  const { data, isFetching } = useSuspenseQuery(notesOptions(page, filter));
  useEffect(() => { setDate(new Date()); }, []);
  useEffect(() => {
    if (page > 0 && data.notes.length === 0) setPage(page - 1);
  }, [page, data.notes.length]);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['notes'] });
  const add = useMutation({
    mutationFn: (value: { text: string; note_date: string }) => addNote({ data: value }),
    onSuccess: async () => { setText(''); setPage(0); setFilter('all'); setFormError(''); await refresh(); toast.success('Note ajoutée'); },
    onError: () => setFormError('La note n’a pas pu être enregistrée. Réessayez.'),
  });
  const toggle = useMutation({
    mutationFn: (value: { id: string; done: boolean }) => toggleNote({ data: value }),
    onSuccess: refresh,
    onError: () => toast.error('La note n’a pas pu être modifiée.'),
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteNote({ data: { id } }),
    onSuccess: async () => { await refresh(); toast.success('Note supprimée'); },
    onError: () => toast.error('La note n’a pas pu être supprimée.'),
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = noteSchema.safeParse({ text, note_date: date ? format(date, 'yyyy-MM-dd') : '' });
    if (!parsed.success) { setFormError(parsed.error.issues[0]?.message ?? 'Vérifiez votre note.'); return; }
    setFormError(''); add.mutate(parsed.data);
  }
  const checkedCount = checks.filter(Boolean).length;
  const filters: { value: NotesFilter; label: string; count: number }[] = [
    { value: 'all', label: 'Toutes', count: data.total },
    { value: 'pending', label: 'À faire', count: data.total - data.done },
    { value: 'done', label: 'Faites', count: data.done },
  ];
  return <div className="app-shell">
    <header className="site-header">
      <div className="header-inner">
        <a href="/" className="brand" aria-label="Test Chaîne Luna, accueil"><span className="brand-mark"><Moon size={21} strokeWidth={1.8} /></span><span>Luna<span className="brand-dot">.</span></span></a>
        <span className="header-current">Journal de test</span>
        <span className="environment"><span className="status-dot" />Environnement de test</span>
      </div>
    </header>
    <main className="main-content">
      <section className="page-intro">
        <div><p className="eyebrow"><span />LE JOURNAL LUNA</p><h1>Test Chaîne Luna</h1><p className="intro-copy">Une chaîne à vérifier. Des notes pour garder le fil.</p></div>
        <div className="intro-emblem" aria-hidden="true"><svg viewBox="0 0 112 112" fill="none"><circle cx="56" cy="56" r="46" /><ellipse cx="56" cy="56" rx="52" ry="20" transform="rotate(-35 56 56)" /><path d="M67 31a26 26 0 1 0 15 39 28 28 0 0 1-15-39Z" /><circle className="orbit-point" cx="94" cy="29" r="4" /></svg></div>
      </section>
      <section className="chain-section" aria-labelledby="chain-heading">
        <div className="section-heading"><h2 id="chain-heading"><ListChecks size={18} />La chaîne de vérification</h2><span className={checkedCount === 3 ? 'progress-label complete' : 'progress-label'}>{checkedCount === 3 && <Check size={14} />}{checkedCount} / 3 étapes vérifiées</span></div>
        <div className="chain-grid">{steps.map((step, index) => <div className={`chain-step ${checks[index] ? 'is-checked' : ''}`} key={step.name}>
          <span className={`step-icon ${step.tone}`}><step.icon size={21} strokeWidth={1.7} /></span>
          <div className="step-details"><span className="step-number">ÉTAPE 0{index + 1}</span><h3>{step.name}</h3><p>{step.description}</p></div>
          <Checkbox checked={checks[index] ?? false} onCheckedChange={(value) => setChecks(checks.map((old, i) => i === index ? value === true : old))} aria-label={`Vérifier ${step.name}`} className="step-checkbox" />
          {index < 2 && <span className="chain-arrow"><ArrowRight size={15} /></span>}
        </div>)}</div>
      </section>
      <div className="workspace">
        <section className="note-form-section" aria-labelledby="new-note-heading">
          <div className="section-heading"><h2 id="new-note-heading"><Plus size={18} />Nouvelle note</h2><span className="small-label">01</span></div>
          <form onSubmit={submit} className="note-form">
            <label htmlFor="note-text">Votre note de test</label>
            <Textarea id="note-text" value={text} onChange={(event) => { setText(event.target.value); if (formError) setFormError(''); }} placeholder="Qu’avez-vous testé ou observé ?" maxLength={1000} aria-describedby={formError ? 'note-error' : undefined} className="note-textarea" />
            <div className="character-count">{text.length} / 1 000</div>
            <label id="date-label">Date du test</label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}><PopoverTrigger asChild><Button variant="outline" className="date-button" aria-labelledby="date-label"><CalendarDays size={17} /><span>{date ? format(date, 'd MMMM yyyy', { locale: fr }) : 'Choisir une date'}</span><ChevronRight size={15} /></Button></PopoverTrigger><PopoverContent align="start" className="w-auto p-0"><Calendar mode="single" locale={fr} selected={date} onSelect={(selected) => { if (selected) { setDate(selected); setCalendarOpen(false); } }} startMonth={new Date(1900, 0)} endMonth={new Date(2100, 11)} className="pointer-events-auto" /></PopoverContent></Popover>
            {formError && <p id="note-error" className="form-error" role="alert">{formError}</p>}
            <Button type="submit" disabled={add.isPending} className="add-note-button">{add.isPending ? <LoaderCircle className="animate-spin" /> : <Plus />} {add.isPending ? 'Enregistrement…' : 'Ajouter la note'}<ArrowRight className="submit-arrow" /></Button>
            <p className="form-footnote"><Database size={13} />Journal partagé</p>
          </form>
        </section>
        <section className="notes-section" aria-labelledby="notes-heading">
          <div className="section-heading"><h2 id="notes-heading"><StickyNote size={18} />Les notes de test<span className="note-count">{data.total}</span></h2>{isFetching && <LoaderCircle size={15} className="animate-spin text-muted-foreground" />}</div>
          <div className="filter-bar" role="group" aria-label="Filtrer les notes">{filters.map((item) => <Button variant="ghost" key={item.value} aria-pressed={filter === item.value} className={`filter-button ${filter === item.value ? 'active' : ''}`} onClick={() => { setFilter(item.value); setPage(0); }}>{item.label}<span>{item.count}</span></Button>)}</div>
          <div className="notes-list">{data.notes.length === 0 ? <div className="empty-state"><div className="empty-illustration" aria-hidden="true"><div className="paper-back" /><div className="paper-front"><span /><span /><span /><CircleCheck size={25} /></div><span className="empty-star">✦</span></div><h3>{filter === 'all' ? 'Le début d’un nouveau test' : filter === 'done' ? 'Aucune note faite' : 'Tout est à jour'}</h3><p>{filter === 'all' ? 'Votre première note trouvera sa place ici.' : filter === 'done' ? 'Les notes terminées apparaîtront ici.' : 'Aucune note à faire pour le moment.'}</p><span className="empty-caption">{filter === 'all' ? 'À vous d’écrire la suite.' : 'Le journal garde le fil.'}</span></div> : data.notes.map((note) => <article className={`note-row ${note.done ? 'note-done' : ''}`} key={note.id}>
            <Checkbox checked={note.done} disabled={toggle.isPending || remove.isPending} onCheckedChange={(done) => toggle.mutate({ id: note.id, done: done === true })} aria-label={`${note.done ? 'Marquer à faire' : 'Marquer comme faite'} : ${note.text}`} />
            <div className="note-body"><p>{note.text}</p><div className="note-meta"><span><CalendarDays size={12} />{format(parseISO(note.note_date), 'd MMM yyyy', { locale: fr })}</span><span className={`note-status ${note.done ? 'done' : ''}`}>{note.done ? 'Faite' : 'À faire'}</span></div></div>
            <Button variant="ghost" size="icon" title="Supprimer la note" aria-label={`Supprimer : ${note.text}`} className="delete-note" disabled={remove.isPending || toggle.isPending} onClick={() => remove.mutate(note.id)}>{remove.isPending && remove.variables === note.id ? <LoaderCircle className="animate-spin" /> : <Trash2 size={16} />}</Button>
          </article>)}</div>
          {data.count > 10 && <div className="pagination"><span>Page {page + 1} sur {Math.ceil(data.count / 10)}</span><Button variant="ghost" size="icon" aria-label="Page précédente" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft /></Button><Button variant="ghost" size="icon" aria-label="Page suivante" disabled={(page + 1) * 10 >= data.count} onClick={() => setPage(page + 1)}><ChevronRight /></Button></div>}
          <div className="notes-bottom"><span className="status-dot" />{data.done} {data.done > 1 ? 'notes faites' : 'note faite'}<span className="bottom-divider">/</span>{data.total - data.done} à faire</div>
        </section>
      </div>
      <footer className="site-footer"><span><Moon size={14} />Test Chaîne Luna</span><span><Database size={13} />Base de données connectée</span></footer>
    </main>
  </div>;
}
