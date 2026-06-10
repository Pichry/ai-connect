import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, Users, ArrowRight, CalendarOff } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { api, ApiError } from '../../lib/api';
import type { EventDto } from '../../lib/types';
import { EventRegisterDialog } from '../components/EventRegisterDialog';
import { ImageWithFallback } from '../components/ImageWithFallback';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatTimeRange(start: string, end: string | null) {
  const startD = new Date(start);
  const startTime = startD.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (!end) return startTime;
  const endD = new Date(end);
  if (endD.toDateString() !== startD.toDateString()) {
    return `${startTime} – multi-day`;
  }
  const endTime = endD.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${startTime} – ${endTime}`;
}

function attendeesLabel(event: EventDto) {
  const count = event._count?.registrations ?? 0;
  if (event.capacity) return `${count} / ${event.capacity} registered`;
  if (count > 0) return `${count} registered`;
  return 'Be the first to register';
}

export function Events() {
  const [events, setEvents] = useState<EventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registerFor, setRegisterFor] = useState<EventDto | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<EventDto[]>('/events');
      setEvents(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not load events.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const upcoming: EventDto[] = [];
    const past: EventDto[] = [];
    for (const event of events) {
      if (new Date(event.startsAt).getTime() >= now) upcoming.push(event);
      else past.push(event);
    }
    past.sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
    return { upcoming, past };
  }, [events]);

  return (
    <div className="min-h-screen pt-20">
      <section className="relative py-24 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Events</h1>
            <p className="text-xl text-primary-foreground/90 max-w-3xl mx-auto">
              Join us for cultural celebrations, educational workshops, and community gatherings
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">Upcoming Events</h2>
            <p className="text-lg text-muted-foreground">
              Mark your calendar for these exciting upcoming events
            </p>
          </motion.div>

          {loading && (
            <div className="grid gap-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-muted/50 animate-pulse" />
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
              <p className="text-destructive">{error}</p>
              <button
                onClick={load}
                className="mt-4 px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && upcoming.length === 0 && (
            <div className="rounded-2xl border border-border bg-card p-12 text-center">
              <CalendarOff className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No upcoming events right now — check back soon.</p>
            </div>
          )}

          {!loading && !error && upcoming.length > 0 && (
            <div className="space-y-8">
              {upcoming.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all group"
                >
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="relative h-64 md:h-auto overflow-hidden">
                      <ImageWithFallback
                        src={event.imageUrl ?? ''}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="md:col-span-2 p-8 flex flex-col justify-center">
                      <h3 className="text-3xl font-bold text-foreground mb-4">{event.title}</h3>
                      <p className="text-muted-foreground mb-6 leading-relaxed">{event.description}</p>
                      <div className="grid sm:grid-cols-2 gap-4 mb-6">
                        <div className="flex items-center gap-2 text-foreground">
                          <Calendar className="w-5 h-5 text-accent flex-shrink-0" />
                          <span>{formatDate(event.startsAt)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-foreground">
                          <Clock className="w-5 h-5 text-accent flex-shrink-0" />
                          <span>{formatTimeRange(event.startsAt, event.endsAt)}</span>
                        </div>
                        {event.location && (
                          <div className="flex items-center gap-2 text-foreground">
                            <MapPin className="w-5 h-5 text-accent flex-shrink-0" />
                            <span>{event.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-foreground">
                          <Users className="w-5 h-5 text-accent flex-shrink-0" />
                          <span>{attendeesLabel(event)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => setRegisterFor(event)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all w-fit"
                      >
                        Register Now <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {!loading && !error && past.length > 0 && (
        <section className="py-20 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <h2 className="text-4xl font-bold text-foreground mb-4">Past Events</h2>
              <p className="text-lg text-muted-foreground">
                Celebrating our successful events and community impact
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {past.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all group"
                >
                  <div className="relative h-56 overflow-hidden">
                    <ImageWithFallback
                      src={event.imageUrl ?? ''}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="text-white text-sm font-medium mb-1">{formatDate(event.startsAt)}</div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-foreground mb-2">{event.title}</h3>
                    <p className="text-muted-foreground mb-4 line-clamp-3">{event.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground pt-4 border-t border-border">
                      {event.location && (
                        <div className="flex items-center gap-1 min-w-0">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">{event.location}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Users className="w-4 h-4" />
                        <span>{event._count?.registrations ?? 0} attended</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      <EventRegisterDialog
        open={registerFor !== null}
        onOpenChange={(open) => !open && setRegisterFor(null)}
        event={registerFor}
        onRegistered={load}
      />
    </div>
  );
}
