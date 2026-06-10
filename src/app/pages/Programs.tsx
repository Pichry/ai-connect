import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Users,
  Globe,
  Target,
  Calendar,
  Award,
  Filter,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { api } from '../../lib/api';
import type { PageContentDto, ProgramDto } from '../../lib/types';

// Maps the icon name stored per program to a Lucide component.
const ICONS: Record<string, LucideIcon> = {
  BookOpen,
  Users,
  Globe,
  Target,
  Calendar,
  Award,
};

export function Programs() {
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [content, setContent] = useState<PageContentDto>({
    key: 'programs',
    heading: 'Our Programs',
    intro:
      'Comprehensive initiatives designed to empower communities, preserve culture, and create lasting impact',
    updatedAt: null,
  });
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [data, pageData] = await Promise.all([
          api.get<ProgramDto[]>('/programs'),
          api.get<PageContentDto>('/page-content/programs'),
        ]);
        if (!active) return;
        setPrograms(data);
        if (pageData) setContent(pageData);
      } catch {
        // keep defaults
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(programs.map((p) => p.category)))],
    [programs],
  );

  const filteredPrograms =
    selectedCategory === 'All'
      ? programs
      : programs.filter((p) => p.category === selectedCategory);

  return (
    <div className="min-h-screen pt-20">
      <section className="relative py-24 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">{content.heading}</h1>
            <p className="text-xl text-primary-foreground/90 max-w-3xl mx-auto">
              {content.intro}
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {categories.length > 1 && (
            <div className="flex items-center justify-center gap-3 mb-12 flex-wrap">
              <Filter className="w-5 h-5 text-muted-foreground" />
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 rounded-full font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-accent text-accent-foreground shadow-md'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading programs…
            </div>
          ) : filteredPrograms.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              Programs will appear here soon.
            </p>
          ) : (
            <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPrograms.map((program, index) => {
                const Icon = ICONS[program.icon] ?? BookOpen;
                return (
                  <motion.div
                    key={program.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all group cursor-pointer"
                  >
                    <div className="relative h-56 overflow-hidden">
                      <ImageWithFallback
                        src={program.imageUrl ?? ''}
                        alt={program.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 bg-accent text-accent-foreground rounded-full text-xs font-medium">
                          {program.category}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">{program.title}</h3>
                      <p className="text-muted-foreground mb-4 leading-relaxed">{program.description}</p>
                      {(program.duration || program.participants) && (
                        <div className="flex items-center gap-4 text-sm text-muted-foreground pt-4 border-t border-border">
                          {program.duration && (
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>{program.duration}</span>
                            </div>
                          )}
                          {program.participants && (
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              <span>{program.participants}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-foreground mb-6">Join a Program</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Interested in participating in one of our programs? We welcome individuals from all backgrounds who share our commitment to cultural preservation and community empowerment.
            </p>
            <a
              href="/join"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl"
            >
              Apply Now
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
