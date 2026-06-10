import {
  ImagePlus,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Save,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api, ApiError } from '../../../lib/api';
import type {
  AdvocacyFocusDto,
  ContactMessageDto,
  DonationTierDto,
  EventDto,
  GalleryItemDto,
  MemberDto,
  PageContentDto,
  PartnerDto,
  ProgramDto,
  PublicationDto,
  TeamMemberDto,
} from '../../../lib/types';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function useApi<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.get<T>(path));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return { data, loading, error, reload: load };
}

function Loading() {
  return (
    <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
      <Loader2 className="w-4 h-4 animate-spin" /> Loading…
    </div>
  );
}

function EmptyState({ icon: Icon, text }: { icon: typeof Mail; text: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
      <Icon className="w-8 h-8 mx-auto mb-2 opacity-60" />
      {text}
    </div>
  );
}

function MessagesPanel() {
  const { data, loading, error } = useApi<ContactMessageDto[]>('/contact');
  if (loading) return <Loading />;
  if (error) return <p className="text-destructive">{error}</p>;
  if (!data || data.length === 0) return <EmptyState icon={Mail} text="No messages yet." />;
  return (
    <div className="space-y-3">
      {data.map((m) => (
        <div key={m.id} className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <div className="font-semibold">{m.name}</div>
              <div className="text-sm text-muted-foreground">
                {m.email}{m.phone ? ` · ${m.phone}` : ''}
              </div>
            </div>
            <div className="text-xs text-muted-foreground whitespace-nowrap">
              {formatDateTime(m.createdAt)}
            </div>
          </div>
          {m.subject && (
            <div className="text-sm font-medium mb-2">Subject: {m.subject}</div>
          )}
          <p className="text-sm whitespace-pre-wrap">{m.message}</p>
        </div>
      ))}
    </div>
  );
}

function MembersPanel() {
  const { data, loading, error } = useApi<MemberDto[]>('/members');
  if (loading) return <Loading />;
  if (error) return <p className="text-destructive">{error}</p>;
  if (!data || data.length === 0) return <EmptyState icon={Users} text="No applicants yet." />;
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Interest</th>
            <th className="px-4 py-3">Applied</th>
          </tr>
        </thead>
        <tbody>
          {data.map((m) => (
            <tr key={m.id} className="border-t border-border align-top">
              <td className="px-4 py-3 font-medium">{m.fullName}</td>
              <td className="px-4 py-3">{m.email}</td>
              <td className="px-4 py-3">{m.phone ?? '—'}</td>
              <td className="px-4 py-3">{m.interest ?? '—'}</td>
              <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                {formatDateTime(m.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const initialEvent = {
  title: '',
  slug: '',
  description: '',
  location: '',
  startsAt: '',
  endsAt: '',
  capacity: '',
  imageUrl: '',
  isPublished: true,
};

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Converts an ISO timestamp to the value a datetime-local input expects (local time). */
function toLocalInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function EventsPanel() {
  const { data, loading, error, reload } = useApi<EventDto[]>('/events?all=true');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<EventDto | null>(null);
  const [form, setForm] = useState(initialEvent);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialEvent);
    setOpen(true);
  }

  function openEdit(ev: EventDto) {
    setEditing(ev);
    setForm({
      title: ev.title,
      slug: ev.slug,
      description: ev.description,
      location: ev.location ?? '',
      startsAt: toLocalInput(ev.startsAt),
      endsAt: toLocalInput(ev.endsAt),
      capacity: ev.capacity != null ? String(ev.capacity) : '',
      imageUrl: ev.imageUrl ?? '',
      isPublished: ev.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialEvent, value: string | boolean) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === 'title' && !f.slug) next.slug = slugify(value as string);
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      description: form.description,
      location: form.location || undefined,
      startsAt: new Date(form.startsAt).toISOString(),
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : undefined,
      capacity: form.capacity ? Number(form.capacity) : undefined,
      imageUrl: form.imageUrl || undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/events/${editing.id}`, payload);
        toast.success('Event updated');
      } else {
        await api.post('/events', payload);
        toast.success('Event created');
      }
      setOpen(false);
      reload();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to save event';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(event: EventDto) {
    if (!confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/events/${event.id}`);
      toast.success('Event deleted');
      reload();
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete event';
      toast.error(message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <UserPlus className="w-4 h-4" /> New event
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={Mail} text="No events yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Starts</th>
                <th className="px-4 py-3">Registrations</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((e) => (
                <tr key={e.id} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{e.title}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(e.startsAt)}</td>
                  <td className="px-4 py-3">
                    {e._count?.registrations ?? 0}
                    {e.capacity ? ` / ${e.capacity}` : ''}
                  </td>
                  <td className="px-4 py-3">{e.isPublished ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(e)}
                        className="text-muted-foreground hover:bg-muted p-2 rounded"
                        aria-label="Edit event"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(e)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded"
                        aria-label="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit event' : 'Create event'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Title *">
                <input
                  required
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Slug *">
                <input
                  required
                  value={form.slug}
                  onChange={(e) => update('slug', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="auto-from-title"
                />
              </Field>
            </div>
            <Field label="Description *">
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </Field>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Starts at *">
                <input
                  required
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(e) => update('startsAt', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Ends at">
                <input
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(e) => update('endsAt', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Location">
                <input
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Capacity">
                <input
                  type="number"
                  min={1}
                  value={form.capacity}
                  onChange={(e) => update('capacity', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <ImageUploadField
              label="Image"
              value={form.imageUrl}
              onChange={(url) => update('imageUrl', url)}
            />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => update('isPublished', e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium">Published (visible on site)</span>
            </label>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Create event'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Reusable editor for a page's heading + intro text. Used by Team (and later Programs, Gallery). */
function PageIntroEditor({ pageKey }: { pageKey: string }) {
  const [heading, setHeading] = useState('');
  const [intro, setIntro] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api.get<PageContentDto>(`/page-content/${pageKey}`);
        if (!active) return;
        setHeading(data.heading);
        setIntro(data.intro);
      } catch {
        // ignore — fields stay empty
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [pageKey]);

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await api.put(`/page-content/${pageKey}`, { heading, intro });
      toast.success('Page text saved');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div className="bg-card rounded-xl border border-border p-5 space-y-3">
      <h3 className="font-semibold">Page heading &amp; intro</h3>
      <Field label="Heading">
        <input
          value={heading}
          onChange={(e) => setHeading(e.target.value)}
          className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </Field>
      <Field label="Intro">
        <textarea
          rows={2}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
        />
      </Field>
      <div className="flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save text
        </button>
      </div>
    </div>
  );
}

const initialMember = {
  name: '',
  role: '',
  bio: '',
  imageUrl: '',
  email: '',
  linkedin: '',
  order: '',
  isPublished: true,
};

function TeamPanel() {
  const { data, loading, error, reload } = useApi<TeamMemberDto[]>('/team?all=true');
  const [editing, setEditing] = useState<TeamMemberDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialMember);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialMember);
    setOpen(true);
  }

  function openEdit(m: TeamMemberDto) {
    setEditing(m);
    setForm({
      name: m.name,
      role: m.role,
      bio: m.bio,
      imageUrl: m.imageUrl ?? '',
      email: m.email ?? '',
      linkedin: m.linkedin ?? '',
      order: m.order != null ? String(m.order) : '',
      isPublished: m.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialMember, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      name: form.name,
      role: form.role,
      bio: form.bio,
      imageUrl: form.imageUrl || undefined,
      email: form.email || undefined,
      linkedin: form.linkedin || undefined,
      order: form.order ? Number(form.order) : undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/team/${editing.id}`, payload);
        toast.success('Team member updated');
      } else {
        await api.post('/team', payload);
        toast.success('Team member added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save member');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(m: TeamMemberDto) {
    if (!confirm(`Delete "${m.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/team/${m.id}`);
      toast.success('Team member deleted');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete member');
    }
  }

  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="team" />

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Team members</h3>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <UserPlus className="w-4 h-4" /> New member
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={Users} text="No team members yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((m) => (
                <tr key={m.id} className="border-t border-border">
                  <td className="px-4 py-3 text-muted-foreground">{m.order}</td>
                  <td className="px-4 py-3 font-medium">{m.name}</td>
                  <td className="px-4 py-3">{m.role}</td>
                  <td className="px-4 py-3">{m.isPublished ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(m)}
                        className="text-muted-foreground hover:bg-muted p-2 rounded"
                        aria-label="Edit member"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(m)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded"
                        aria-label="Delete member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit team member' : 'Add team member'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Name *">
                <input
                  required
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Role *">
                <input
                  required
                  value={form.role}
                  onChange={(e) => update('role', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <Field label="Bio *">
              <textarea
                required
                rows={3}
                value={form.bio}
                onChange={(e) => update('bio', e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </Field>
            <ImageUploadField
              label="Photo"
              value={form.imageUrl}
              onChange={(url) => update('imageUrl', url)}
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Email">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="LinkedIn URL">
                <input
                  type="url"
                  value={form.linkedin}
                  onChange={(e) => update('linkedin', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => update('isPublished', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Published (visible on site)</span>
              </label>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Add member'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const PROGRAM_ICONS = ['BookOpen', 'Users', 'Globe', 'Target', 'Calendar', 'Award'];

const initialProgram = {
  title: '',
  category: '',
  description: '',
  imageUrl: '',
  icon: 'BookOpen',
  duration: '',
  participants: '',
  order: '',
  isPublished: true,
};

function ProgramsPanel() {
  const { data, loading, error, reload } = useApi<ProgramDto[]>('/programs?all=true');
  const [editing, setEditing] = useState<ProgramDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialProgram);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialProgram);
    setOpen(true);
  }

  function openEdit(p: ProgramDto) {
    setEditing(p);
    setForm({
      title: p.title,
      category: p.category,
      description: p.description,
      imageUrl: p.imageUrl ?? '',
      icon: p.icon,
      duration: p.duration ?? '',
      participants: p.participants ?? '',
      order: p.order != null ? String(p.order) : '',
      isPublished: p.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialProgram, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      title: form.title,
      category: form.category,
      description: form.description,
      imageUrl: form.imageUrl || undefined,
      icon: form.icon,
      duration: form.duration || undefined,
      participants: form.participants || undefined,
      order: form.order ? Number(form.order) : undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/programs/${editing.id}`, payload);
        toast.success('Program updated');
      } else {
        await api.post('/programs', payload);
        toast.success('Program added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save program');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(p: ProgramDto) {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/programs/${p.id}`);
      toast.success('Program deleted');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete program');
    }
  }

  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="programs" />

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Programs</h3>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Plus className="w-4 h-4" /> New program
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={Mail} text="No programs yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-4 py-3 text-muted-foreground">{p.order}</td>
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3">{p.isPublished ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="text-muted-foreground hover:bg-muted p-2 rounded"
                        aria-label="Edit program"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded"
                        aria-label="Delete program"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit program' : 'Add program'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Title *">
                <input
                  required
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Category *">
                <input
                  required
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  placeholder="e.g. Education"
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <Field label="Description *">
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </Field>
            <ImageUploadField
              label="Image"
              value={form.imageUrl}
              onChange={(url) => update('imageUrl', url)}
            />
            <div className="grid sm:grid-cols-3 gap-3">
              <Field label="Icon">
                <select
                  value={form.icon}
                  onChange={(e) => update('icon', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {PROGRAM_ICONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Duration">
                <input
                  value={form.duration}
                  onChange={(e) => update('duration', e.target.value)}
                  placeholder="e.g. 6 months"
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Participants">
                <input
                  value={form.participants}
                  onChange={(e) => update('participants', e.target.value)}
                  placeholder="e.g. 150+"
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => update('isPublished', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Published (visible on site)</span>
              </label>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Add program'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const initialGalleryItem = {
  title: '',
  category: '',
  imageUrl: '',
  order: '',
  isPublished: true,
};

function GalleryPanel() {
  const { data, loading, error, reload } = useApi<GalleryItemDto[]>('/gallery?all=true');
  const [editing, setEditing] = useState<GalleryItemDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialGalleryItem);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialGalleryItem);
    setOpen(true);
  }

  function openEdit(g: GalleryItemDto) {
    setEditing(g);
    setForm({
      title: g.title,
      category: g.category,
      imageUrl: g.imageUrl,
      order: g.order != null ? String(g.order) : '',
      isPublished: g.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialGalleryItem, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    if (!form.imageUrl) {
      toast.error('Please upload or paste an image first');
      return;
    }
    setSubmitting(true);
    const payload = {
      title: form.title,
      category: form.category,
      imageUrl: form.imageUrl,
      order: form.order ? Number(form.order) : undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/gallery/${editing.id}`, payload);
        toast.success('Image updated');
      } else {
        await api.post('/gallery', payload);
        toast.success('Image added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save image');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(g: GalleryItemDto) {
    if (!confirm(`Delete "${g.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/gallery/${g.id}`);
      toast.success('Image deleted');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete image');
    }
  }

  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="gallery" />

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Gallery images</h3>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <ImagePlus className="w-4 h-4" /> New image
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={ImagePlus} text="No images yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((g) => (
            <div key={g.id} className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="relative h-40 bg-muted">
                <img src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
                {!g.isPublished && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-background/80 text-xs">
                    Hidden
                  </span>
                )}
              </div>
              <div className="p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-medium truncate">{g.title}</div>
                  <div className="text-xs text-muted-foreground">{g.category} · #{g.order}</div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => openEdit(g)}
                    className="text-muted-foreground hover:bg-muted p-2 rounded"
                    aria-label="Edit image"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(g)}
                    className="text-destructive hover:bg-destructive/10 p-2 rounded"
                    aria-label="Delete image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit image' : 'Add image'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <ImageUploadField
              label="Image *"
              value={form.imageUrl}
              onChange={(url) => update('imageUrl', url)}
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Title *">
                <input
                  required
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Category *">
                <input
                  required
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  placeholder="e.g. Events"
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => update('isPublished', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Published (visible on site)</span>
              </label>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Add image'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const initialPartner = { name: '', category: '', order: '', isPublished: true };

function PartnersPanel() {
  const { data, loading, error, reload } = useApi<PartnerDto[]>('/partners?all=true');
  const [editing, setEditing] = useState<PartnerDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialPartner);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialPartner);
    setOpen(true);
  }

  function openEdit(p: PartnerDto) {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      order: p.order != null ? String(p.order) : '',
      isPublished: p.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialPartner, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      name: form.name,
      category: form.category,
      order: form.order ? Number(form.order) : undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/partners/${editing.id}`, payload);
        toast.success('Partner updated');
      } else {
        await api.post('/partners', payload);
        toast.success('Partner added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save partner');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(p: PartnerDto) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/partners/${p.id}`);
      toast.success('Partner deleted');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete partner');
    }
  }

  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="partners" />

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Partners</h3>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Plus className="w-4 h-4" /> New partner
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={Mail} text="No partners yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-4 py-3 text-muted-foreground">{p.order}</td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3">{p.isPublished ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="text-muted-foreground hover:bg-muted p-2 rounded"
                        aria-label="Edit partner"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded"
                        aria-label="Delete partner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit partner' : 'Add partner'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Field label="Name *">
              <input
                required
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>
            <Field label="Category *">
              <input
                required
                value={form.category}
                onChange={(e) => update('category', e.target.value)}
                placeholder="e.g. International Organizations"
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>
            <p className="text-xs text-muted-foreground">
              Partners are grouped by category on the public page. Use the same category
              name to group several partners together.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => update('isPublished', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Published (visible on site)</span>
              </label>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Add partner'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const initialPublication = {
  title: '',
  authors: '',
  date: '',
  category: '',
  abstract: '',
  pages: '',
  pdfUrl: '',
  order: '',
  isPublished: true,
};

function ResearchPanel() {
  const { data, loading, error, reload } = useApi<PublicationDto[]>('/publications?all=true');
  const [editing, setEditing] = useState<PublicationDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialPublication);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialPublication);
    setOpen(true);
  }

  function openEdit(p: PublicationDto) {
    setEditing(p);
    setForm({
      title: p.title,
      authors: p.authors,
      date: p.date,
      category: p.category,
      abstract: p.abstract,
      pages: p.pages != null ? String(p.pages) : '',
      pdfUrl: p.pdfUrl ?? '',
      order: p.order != null ? String(p.order) : '',
      isPublished: p.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialPublication, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      title: form.title,
      authors: form.authors,
      date: form.date,
      category: form.category,
      abstract: form.abstract,
      pages: form.pages ? Number(form.pages) : undefined,
      pdfUrl: form.pdfUrl || undefined,
      order: form.order ? Number(form.order) : undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/publications/${editing.id}`, payload);
        toast.success('Publication updated');
      } else {
        await api.post('/publications', payload);
        toast.success('Publication added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save publication');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(p: PublicationDto) {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/publications/${p.id}`);
      toast.success('Publication deleted');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete publication');
    }
  }

  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="research" />

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Publications</h3>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Plus className="w-4 h-4" /> New publication
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={Mail} text="No publications yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-4 py-3 text-muted-foreground">{p.order}</td>
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{p.date}</td>
                  <td className="px-4 py-3">{p.isPublished ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="text-muted-foreground hover:bg-muted p-2 rounded"
                        aria-label="Edit publication"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded"
                        aria-label="Delete publication"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit publication' : 'Add publication'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Field label="Title *">
              <input
                required
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>
            <Field label="Abstract *">
              <textarea
                required
                rows={3}
                value={form.abstract}
                onChange={(e) => update('abstract', e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </Field>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Authors *">
                <input
                  required
                  value={form.authors}
                  onChange={(e) => update('authors', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Date *">
                <input
                  required
                  value={form.date}
                  onChange={(e) => update('date', e.target.value)}
                  placeholder="e.g. March 2026"
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Category *">
                <input
                  required
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  placeholder="e.g. Policy"
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Pages">
                <input
                  type="number"
                  min={1}
                  value={form.pages}
                  onChange={(e) => update('pages', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <Field label="PDF URL (download link)">
              <input
                type="url"
                value={form.pdfUrl}
                onChange={(e) => update('pdfUrl', e.target.value)}
                placeholder="https://… (leave empty to hide the Download button)"
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>
            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => update('isPublished', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Published (visible on site)</span>
              </label>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Add publication'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const ADVOCACY_ICONS = ['Heart', 'Users', 'Globe', 'Scale', 'Lightbulb', 'Megaphone'];

const initialFocus = {
  title: '',
  description: '',
  icon: 'Heart',
  order: '',
  isPublished: true,
};

function AdvocacyPanel() {
  const { data, loading, error, reload } = useApi<AdvocacyFocusDto[]>('/advocacy-focus?all=true');
  const [editing, setEditing] = useState<AdvocacyFocusDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialFocus);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialFocus);
    setOpen(true);
  }

  function openEdit(a: AdvocacyFocusDto) {
    setEditing(a);
    setForm({
      title: a.title,
      description: a.description,
      icon: a.icon,
      order: a.order != null ? String(a.order) : '',
      isPublished: a.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialFocus, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      title: form.title,
      description: form.description,
      icon: form.icon,
      order: form.order ? Number(form.order) : undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/advocacy-focus/${editing.id}`, payload);
        toast.success('Focus area updated');
      } else {
        await api.post('/advocacy-focus', payload);
        toast.success('Focus area added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save focus area');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(a: AdvocacyFocusDto) {
    if (!confirm(`Delete "${a.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/advocacy-focus/${a.id}`);
      toast.success('Focus area deleted');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete focus area');
    }
  }

  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="advocacy" />

      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Focus areas</h3>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Plus className="w-4 h-4" /> New focus area
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={Mail} text="No focus areas yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Icon</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((a) => (
                <tr key={a.id} className="border-t border-border">
                  <td className="px-4 py-3 text-muted-foreground">{a.order}</td>
                  <td className="px-4 py-3 font-medium">{a.title}</td>
                  <td className="px-4 py-3">{a.icon}</td>
                  <td className="px-4 py-3">{a.isPublished ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(a)}
                        className="text-muted-foreground hover:bg-muted p-2 rounded"
                        aria-label="Edit focus area"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(a)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded"
                        aria-label="Delete focus area"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit focus area' : 'Add focus area'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Title *">
                <input
                  required
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Icon">
                <select
                  value={form.icon}
                  onChange={(e) => update('icon', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  {ADVOCACY_ICONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Description *">
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            </Field>
            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => update('isPublished', e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium">Published (visible on site)</span>
              </label>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Add focus area'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Image field with both file upload and a paste-URL fallback, plus a live preview. */
function ImageUploadField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await api.upload(file);
      onChange(url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <Field label={label}>
      <div className="space-y-2">
        {value && (
          <img
            src={value}
            alt="preview"
            className="w-full h-40 object-cover rounded-lg border border-border"
          />
        )}
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border hover:bg-muted cursor-pointer text-sm">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ImagePlus className="w-4 h-4" />
            )}
            {uploading ? 'Uploading…' : 'Upload image'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFile}
              disabled={uploading}
            />
          </label>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-sm text-muted-foreground hover:text-destructive"
            >
              Remove
            </button>
          )}
        </div>
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="…or paste an image URL"
          className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>
    </Field>
  );
}

type SettingField = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'image';
  rows?: number;
  hint?: string;
};

/** Loads /site-settings, edits the given keys, and saves them back in bulk. */
function SettingsEditor({ title, fields }: { title: string; fields: SettingField[] }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await api.get<Record<string, string>>('/site-settings');
        if (!active) return;
        const picked: Record<string, string> = {};
        for (const f of fields) picked[f.key] = data[f.key] ?? '';
        setValues(picked);
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await api.put('/site-settings', { settings: values });
      toast.success('Saved');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div className="bg-card rounded-xl border border-border p-5 space-y-3">
      <h3 className="font-semibold">{title}</h3>
      {fields.map((f) =>
        f.type === 'image' ? (
          <ImageUploadField
            key={f.key}
            label={f.label}
            value={values[f.key] ?? ''}
            onChange={(url) => setValues((v) => ({ ...v, [f.key]: url }))}
          />
        ) : (
          <Field key={f.key} label={f.label}>
            {f.type === 'textarea' ? (
              <textarea
                rows={f.rows ?? 3}
                value={values[f.key] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              />
            ) : (
              <input
                value={values[f.key] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            )}
            {f.hint && <p className="text-xs text-muted-foreground mt-1">{f.hint}</p>}
          </Field>
        ),
      )}
      <div className="flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save
        </button>
      </div>
    </div>
  );
}

function HomePanel() {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Edit the homepage text and images here. The "Our Programs" cards on the homepage
        are pulled automatically from the Programs tab.
      </p>
      <SettingsEditor
        title="Hero section"
        fields={[
          { key: 'home_hero_title', label: 'Hero title', type: 'text' },
          { key: 'home_hero_subtitle', label: 'Hero subtitle', type: 'textarea', rows: 2 },
          { key: 'home_hero_image', label: 'Hero background image', type: 'image' },
        ]}
      />
      <SettingsEditor
        title="Who We Are"
        fields={[
          { key: 'home_about_heading', label: 'Heading', type: 'text' },
          {
            key: 'home_about_text',
            label: 'Text (separate paragraphs with a blank line)',
            type: 'textarea',
            rows: 5,
          },
          { key: 'home_about_image', label: 'Image', type: 'image' },
        ]}
      />
      <SettingsEditor
        title="What We Do (section headings)"
        fields={[
          { key: 'home_whatwedo_heading', label: 'Heading', type: 'text' },
          { key: 'home_whatwedo_subtitle', label: 'Subtitle', type: 'textarea', rows: 2 },
        ]}
      />
      <SettingsEditor
        title="Featured Initiative"
        fields={[
          { key: 'home_featured_badge', label: 'Badge label', type: 'text' },
          { key: 'home_featured_title', label: 'Title', type: 'text' },
          { key: 'home_featured_text', label: 'Description', type: 'textarea', rows: 3 },
          { key: 'home_featured_image', label: 'Image', type: 'image' },
        ]}
      />
      <SettingsEditor
        title="Our Impact (stats)"
        fields={[
          { key: 'home_impact_heading', label: 'Heading', type: 'text' },
          { key: 'home_impact_subtitle', label: 'Subtitle', type: 'textarea', rows: 2 },
          { key: 'home_stat1_number', label: 'Stat 1 — number' },
          { key: 'home_stat1_label', label: 'Stat 1 — label' },
          { key: 'home_stat2_number', label: 'Stat 2 — number' },
          { key: 'home_stat2_label', label: 'Stat 2 — label' },
          { key: 'home_stat3_number', label: 'Stat 3 — number' },
          { key: 'home_stat3_label', label: 'Stat 3 — label' },
          { key: 'home_stat4_number', label: 'Stat 4 — number' },
          { key: 'home_stat4_label', label: 'Stat 4 — label' },
        ]}
      />
      <SettingsEditor
        title="Programs section headings"
        fields={[
          { key: 'home_programs_heading', label: 'Heading', type: 'text' },
          { key: 'home_programs_subtitle', label: 'Subtitle', type: 'textarea', rows: 2 },
        ]}
      />
      <SettingsEditor
        title="Closing call-to-action"
        fields={[
          { key: 'home_cta_title', label: 'Title', type: 'textarea', rows: 2 },
          { key: 'home_cta_text', label: 'Text', type: 'textarea', rows: 2 },
        ]}
      />
    </div>
  );
}

function AboutPanel() {
  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="about" />
      <SettingsEditor
        title="About page content"
        fields={[
          {
            key: 'about_story',
            label: 'Our Story (separate paragraphs with a blank line)',
            type: 'textarea',
            rows: 6,
          },
          { key: 'about_mission', label: 'Mission', type: 'textarea', rows: 3 },
          { key: 'about_vision', label: 'Vision', type: 'textarea', rows: 3 },
          { key: 'about_values', label: 'Values (separate with •)', type: 'text' },
        ]}
      />
    </div>
  );
}

function ContactPanel() {
  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="contact" />
      <SettingsEditor
        title="Contact details"
        fields={[
          { key: 'contact_intro', label: 'Get in touch text', type: 'textarea', rows: 2 },
          { key: 'contact_address', label: 'Address', type: 'textarea', rows: 2 },
          { key: 'contact_email', label: 'Primary email' },
          { key: 'contact_email2', label: 'Secondary email (optional)' },
          { key: 'contact_phone', label: 'Phone' },
          { key: 'contact_hours', label: 'Office hours', type: 'textarea', rows: 3 },
          {
            key: 'contact_map_url',
            label: 'Google Maps embed URL',
            type: 'textarea',
            rows: 2,
            hint: 'Google Maps → Share → Embed a map → copy the src="..." URL.',
          },
        ]}
      />
    </div>
  );
}

const initialTier = {
  amount: '',
  label: '',
  description: '',
  popular: false,
  order: '',
  isPublished: true,
};

function DonationTiersPanel() {
  const { data, loading, error, reload } = useApi<DonationTierDto[]>('/donation-tiers?all=true');
  const [editing, setEditing] = useState<DonationTierDto | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialTier);
  const [submitting, setSubmitting] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(initialTier);
    setOpen(true);
  }

  function openEdit(t: DonationTierDto) {
    setEditing(t);
    setForm({
      amount: String(t.amount),
      label: t.label,
      description: t.description,
      popular: t.popular,
      order: t.order != null ? String(t.order) : '',
      isPublished: t.isPublished,
    });
    setOpen(true);
  }

  function update(field: keyof typeof initialTier, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      amount: Number(form.amount),
      label: form.label,
      description: form.description,
      popular: form.popular,
      order: form.order ? Number(form.order) : undefined,
      isPublished: form.isPublished,
    };
    try {
      if (editing) {
        await api.patch(`/donation-tiers/${editing.id}`, payload);
        toast.success('Tier updated');
      } else {
        await api.post('/donation-tiers', payload);
        toast.success('Tier added');
      }
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to save tier');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(t: DonationTierDto) {
    if (!confirm(`Delete the ${t.label} tier? This cannot be undone.`)) return;
    try {
      await api.delete(`/donation-tiers/${t.id}`);
      toast.success('Tier deleted');
      reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Failed to delete tier');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Suggested donation amounts</h3>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
        >
          <Plus className="w-4 h-4" /> New tier
        </button>
      </div>

      {loading && <Loading />}
      {error && <p className="text-destructive">{error}</p>}
      {!loading && !error && data && data.length === 0 && (
        <EmptyState icon={Mail} text="No donation tiers yet." />
      )}
      {!loading && !error && data && data.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Amount ($)</th>
                <th className="px-4 py-3">Label</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Popular</th>
                <th className="px-4 py-3 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {data.map((t) => (
                <tr key={t.id} className="border-t border-border">
                  <td className="px-4 py-3 text-muted-foreground">{t.order}</td>
                  <td className="px-4 py-3 font-medium">{t.amount}</td>
                  <td className="px-4 py-3">{t.label}</td>
                  <td className="px-4 py-3 text-muted-foreground">{t.description}</td>
                  <td className="px-4 py-3">{t.popular ? 'Yes' : ''}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(t)}
                        className="text-muted-foreground hover:bg-muted p-2 rounded"
                        aria-label="Edit tier"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(t)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded"
                        aria-label="Delete tier"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit tier' : 'Add tier'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Amount in USD *">
                <input
                  required
                  type="number"
                  min={1}
                  value={form.amount}
                  onChange={(e) => update('amount', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Label *">
                <input
                  required
                  value={form.label}
                  onChange={(e) => update('label', e.target.value)}
                  placeholder="e.g. $10"
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
            <Field label="Description *">
              <input
                required
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="e.g. Sponsors cultural learning materials"
                className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>
            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <Field label="Display order">
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => update('order', e.target.value)}
                  className="w-full px-3 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <div className="space-y-2 mt-6">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.popular}
                    onChange={(e) => update('popular', e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">Mark as "Popular"</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => update('isPublished', e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">Published (visible on site)</span>
                </label>
              </div>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 inline-flex items-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editing ? 'Save changes' : 'Add tier'}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DonatePanel() {
  return (
    <div className="space-y-6">
      <PageIntroEditor pageKey="donate" />
      <SettingsEditor
        title="Impact text"
        fields={[
          { key: 'donate_impact_title', label: 'Impact heading', type: 'text' },
          { key: 'donate_impact_text', label: 'Impact paragraph', type: 'textarea', rows: 4 },
        ]}
      />
      <DonationTiersPanel />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1">{label}</span>
      {children}
    </label>
  );
}

export function Dashboard() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <Tabs defaultValue="messages">
        <TabsList>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="team">Team</TabsTrigger>
          <TabsTrigger value="programs">Programs</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="partners">Partners</TabsTrigger>
          <TabsTrigger value="research">Research</TabsTrigger>
          <TabsTrigger value="advocacy">Advocacy</TabsTrigger>
          <TabsTrigger value="home">Home</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="donate">Donate</TabsTrigger>
        </TabsList>
        <TabsContent value="messages" className="mt-6">
          <MessagesPanel />
        </TabsContent>
        <TabsContent value="members" className="mt-6">
          <MembersPanel />
        </TabsContent>
        <TabsContent value="events" className="mt-6">
          <EventsPanel />
        </TabsContent>
        <TabsContent value="team" className="mt-6">
          <TeamPanel />
        </TabsContent>
        <TabsContent value="programs" className="mt-6">
          <ProgramsPanel />
        </TabsContent>
        <TabsContent value="gallery" className="mt-6">
          <GalleryPanel />
        </TabsContent>
        <TabsContent value="partners" className="mt-6">
          <PartnersPanel />
        </TabsContent>
        <TabsContent value="research" className="mt-6">
          <ResearchPanel />
        </TabsContent>
        <TabsContent value="advocacy" className="mt-6">
          <AdvocacyPanel />
        </TabsContent>
        <TabsContent value="home" className="mt-6">
          <HomePanel />
        </TabsContent>
        <TabsContent value="about" className="mt-6">
          <AboutPanel />
        </TabsContent>
        <TabsContent value="contact" className="mt-6">
          <ContactPanel />
        </TabsContent>
        <TabsContent value="donate" className="mt-6">
          <DonatePanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
