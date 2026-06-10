import { Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api, ApiError } from '../../lib/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: { slug: string; title: string } | null;
  onRegistered?: () => void;
};

const initial = { name: '', email: '', phone: '' };

export function EventRegisterDialog({ open, onOpenChange, event, onRegistered }: Props) {
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) setForm(initial);
  }, [open]);

  const update =
    (field: keyof typeof initial) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!event || submitting) return;
    setSubmitting(true);
    try {
      await api.post(`/events/${event.slug}/register`, {
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
      });
      toast.success(`You're registered for ${event.title}!`);
      onRegistered?.();
      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Register for {event?.title ?? 'event'}</DialogTitle>
          <DialogDescription>
            We'll send confirmation details to the email you provide.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium mb-2">Name *</label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={update('name')}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium mb-2">Email *</label>
            <input
              id="reg-email"
              type="email"
              required
              value={form.email}
              onChange={update('email')}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-sm font-medium mb-2">Phone</label>
            <input
              id="reg-phone"
              type="tel"
              value={form.phone}
              onChange={update('phone')}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              placeholder="+250 …"
            />
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-5 py-2.5 rounded-lg border border-border hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-colors inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Registering' : 'Register'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
