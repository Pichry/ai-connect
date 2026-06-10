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
  interest: string;
};

const initial = { fullName: '', email: '', phone: '', motivation: '' };

export function ApplyDialog({ open, onOpenChange, interest }: Props) {
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [duplicateEmail, setDuplicateEmail] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial);
      setDuplicateEmail(false);
    }
  }, [open]);

  const update =
    (field: keyof typeof initial) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      if (field === 'email') setDuplicateEmail(false);
    };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setDuplicateEmail(false);
    try {
      await api.post('/members', {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone || undefined,
        interest,
        motivation: form.motivation || undefined,
      });
      toast.success(`Thanks for applying as a ${interest}! We'll be in touch.`);
      onOpenChange(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setDuplicateEmail(true);
      } else {
        const message =
          err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Apply as a {interest}</DialogTitle>
          <DialogDescription>
            Tell us a little about yourself and we'll follow up by email.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="apply-fullName" className="block text-sm font-medium mb-2">
              Full name *
            </label>
            <input
              id="apply-fullName"
              type="text"
              required
              minLength={2}
              value={form.fullName}
              onChange={update('fullName')}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <div>
            <label htmlFor="apply-email" className="block text-sm font-medium mb-2">
              Email *
            </label>
            <input
              id="apply-email"
              type="email"
              required
              value={form.email}
              onChange={update('email')}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
            />
            {duplicateEmail && (
              <p className="mt-2 text-sm text-destructive">
                You've already applied with this email. We'll be in touch soon.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="apply-phone" className="block text-sm font-medium mb-2">
              Phone
            </label>
            <input
              id="apply-phone"
              type="tel"
              value={form.phone}
              onChange={update('phone')}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent"
              placeholder="+250 …"
            />
          </div>

          <div>
            <label htmlFor="apply-motivation" className="block text-sm font-medium mb-2">
              Why do you want to {interest === 'Sponsor' ? 'sponsor IBG CBC' : `join as a ${interest.toLowerCase()}`}?
            </label>
            <textarea
              id="apply-motivation"
              rows={4}
              value={form.motivation}
              onChange={update('motivation')}
              className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent resize-none"
              placeholder="A few sentences about what draws you to this opportunity (optional)."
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
              {submitting ? 'Submitting' : 'Submit application'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
