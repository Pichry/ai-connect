import { motion } from 'framer-motion';
import { Mail, Linkedin, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { api } from '../../lib/api';
import type { PageContentDto, TeamMemberDto } from '../../lib/types';

export function Team() {
  const [members, setMembers] = useState<TeamMemberDto[]>([]);
  const [content, setContent] = useState<PageContentDto>({
    key: 'team',
    heading: 'Our Team',
    intro:
      'Meet the passionate individuals driving cultural preservation and community empowerment',
    updatedAt: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [teamData, pageData] = await Promise.all([
          api.get<TeamMemberDto[]>('/team'),
          api.get<PageContentDto>('/page-content/team'),
        ]);
        if (!active) return;
        setMembers(teamData);
        if (pageData) setContent(pageData);
      } catch {
        // Leave defaults in place if the API is unreachable.
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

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

      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">Leadership Team</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our youth-led team brings together diverse expertise in culture, education, research, and community development
            </p>
          </motion.div>

          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading team…
            </div>
          ) : members.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              Team members will appear here soon.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {members.map((member, index) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all group"
                >
                  <div className="relative h-80 overflow-hidden">
                    <ImageWithFallback
                      src={member.imageUrl ?? ''}
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-foreground mb-1">{member.name}</h3>
                    <p className="text-accent font-medium mb-3">{member.role}</p>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4">{member.bio}</p>
                    <div className="flex gap-3">
                      <a
                        href={member.email ? `mailto:${member.email}` : '#'}
                        className="w-9 h-9 rounded-full bg-muted hover:bg-accent flex items-center justify-center transition-colors group/icon"
                        aria-label={`Email ${member.name}`}
                      >
                        <Mail className="w-4 h-4 text-muted-foreground group-hover/icon:text-accent-foreground" />
                      </a>
                      <a
                        href={member.linkedin ?? '#'}
                        target={member.linkedin ? '_blank' : undefined}
                        rel={member.linkedin ? 'noopener noreferrer' : undefined}
                        className="w-9 h-9 rounded-full bg-muted hover:bg-accent flex items-center justify-center transition-colors group/icon"
                        aria-label={`${member.name} on LinkedIn`}
                      >
                        <Linkedin className="w-4 h-4 text-muted-foreground group-hover/icon:text-accent-foreground" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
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
            <h2 className="text-4xl font-bold text-foreground mb-6">Join Our Team</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              We're always looking for passionate individuals who want to make a difference. Check out our current opportunities or reach out to learn more about working with IBG CBC.
            </p>
            <a
              href="/join"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl"
            >
              View Opportunities
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
