import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Megaphone,
  Heart,
  Users,
  Globe,
  Scale,
  Lightbulb,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { api } from '../../lib/api';
import type { AdvocacyFocusDto, PageContentDto } from '../../lib/types';

// Maps the icon name stored per focus area to a Lucide component.
const ICONS: Record<string, LucideIcon> = {
  Heart,
  Users,
  Globe,
  Scale,
  Lightbulb,
  Megaphone,
};

export function Advocacy() {
  const [focusAreas, setFocusAreas] = useState<AdvocacyFocusDto[]>([]);
  const [content, setContent] = useState<PageContentDto>({
    key: 'advocacy',
    heading: 'Advocacy',
    intro:
      'Amplifying community voices and driving policy change for cultural preservation and inclusion',
    updatedAt: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [data, pageData] = await Promise.all([
          api.get<AdvocacyFocusDto[]>('/advocacy-focus'),
          api.get<PageContentDto>('/page-content/advocacy'),
        ]);
        if (!active) return;
        setFocusAreas(data);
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
          <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-bold text-foreground mb-6">Our Advocacy Work</h2>
              <div className="space-y-4 text-lg text-muted-foreground">
                <p>
                  IBG CBC serves as a bridge between communities and policymakers, ensuring that cultural preservation and youth empowerment remain priorities in national development agendas.
                </p>
                <p>
                  Through research, public campaigns, and stakeholder engagement, we advocate for policies that recognize cultural rights, support traditional practices, and create opportunities for youth leadership.
                </p>
                <p>
                  Our advocacy is grounded in community voices and evidence-based research, making sure that policy decisions reflect the real needs and aspirations of the people we serve.
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative h-96 rounded-2xl overflow-hidden shadow-2xl"
            >
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1515657241610-a6b33f0f6c5a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHw0fHxBZnJpY2FuJTIweW91dGglMjBjb21tdW5pdHklMjBnYXRoZXJpbmclMjBjdWx0dXJhbHxlbnwxfHx8fDE3Nzc1NzE1OTd8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Advocacy work"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4 text-center">Our Focus Areas</h2>
            <p className="text-lg text-muted-foreground text-center max-w-2xl mx-auto">
              Strategic priorities guiding our advocacy efforts
            </p>
          </motion.div>

          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading focus areas…
            </div>
          ) : focusAreas.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              Focus areas will appear here soon.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {focusAreas.map((area, index) => {
                const Icon = ICONS[area.icon] ?? Heart;
                return (
                  <motion.div
                    key={area.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all"
                  >
                    <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                      <Icon className="w-7 h-7 text-accent" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-3">{area.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{area.description}</p>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4 text-center">Key Initiatives</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Policy Engagement</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Regular consultations with government ministries on cultural policy</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Submission of policy briefs and recommendations</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Participation in parliamentary hearings and forums</span>
                </li>
              </ul>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Public Campaigns</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Social media advocacy for cultural rights awareness</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Community mobilization for grassroots advocacy</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Public events raising awareness on key issues</span>
                </li>
              </ul>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Coalition Building</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Partnerships with other civil society organizations</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Joint advocacy campaigns with community groups</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Regional and international advocacy networks</span>
                </li>
              </ul>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Research & Evidence</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Data collection to inform advocacy positions</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Publication of evidence-based policy recommendations</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Community impact assessments</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Megaphone className="w-16 h-16 mx-auto mb-6 text-accent" />
            <h2 className="text-4xl font-bold mb-6">Join Our Advocacy Efforts</h2>
            <p className="text-xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto">
              Change happens when communities unite. Whether you're an individual, organization, or institution, there are many ways to support our advocacy work.
            </p>
            <a
              href="/join"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl"
            >
              Get Involved
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
