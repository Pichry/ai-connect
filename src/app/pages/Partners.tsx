import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Handshake,
  Globe,
  Building2,
  GraduationCap,
  Heart,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { api } from '../../lib/api';
import type { PageContentDto, PartnerDto } from '../../lib/types';

// Picks an icon for each partner category, falling back to a handshake.
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  'International Organizations': Globe,
  'Government Institutions': Building2,
  'Educational Institutions': GraduationCap,
  'Civil Society Organizations': Heart,
};

export function Partners() {
  const [partners, setPartners] = useState<PartnerDto[]>([]);
  const [content, setContent] = useState<PageContentDto>({
    key: 'partners',
    heading: 'Our Partners',
    intro: 'Collaborating with local and global institutions to amplify our impact',
    updatedAt: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [data, pageData] = await Promise.all([
          api.get<PartnerDto[]>('/partners'),
          api.get<PageContentDto>('/page-content/partners'),
        ]);
        if (!active) return;
        setPartners(data);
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

  // Group partners by category, preserving order of first appearance.
  const categories = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const p of partners) {
      if (!map.has(p.category)) map.set(p.category, []);
      map.get(p.category)!.push(p.name);
    }
    return Array.from(map.entries()).map(([title, names]) => ({ title, names }));
  }, [partners]);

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
            <h2 className="text-4xl font-bold text-foreground mb-4">Partnership Philosophy</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              We believe in the power of collaboration. Our partnerships are built on mutual respect, shared values, and a commitment to sustainable impact. Together, we create opportunities that bridge cultures and empower communities.
            </p>
          </motion.div>

          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center mb-20">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading partners…
            </div>
          ) : categories.length === 0 ? (
            <p className="text-center text-muted-foreground py-12 mb-20">
              Partners will appear here soon.
            </p>
          ) : (
            <div className="grid md:grid-cols-2 gap-8 mb-20">
              {categories.map((category, index) => {
                const Icon = CATEGORY_ICONS[category.title] ?? Handshake;
                return (
                  <motion.div
                    key={category.title}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-card rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all"
                  >
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-accent" />
                      </div>
                      <h3 className="text-2xl font-semibold text-foreground">{category.title}</h3>
                    </div>
                    <ul className="space-y-3">
                      {category.names.map((partner, pIndex) => (
                        <li
                          key={pIndex}
                          className="flex items-center gap-3 text-muted-foreground"
                        >
                          <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0"></div>
                          <span>{partner}</span>
                        </li>
                      ))}
                    </ul>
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
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">Partnership Benefits</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              What partners gain from collaborating with IBG CBC
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: 'Community Access',
                desc: 'Direct connection to engaged youth and community networks across Rwanda'
              },
              {
                title: 'Cultural Expertise',
                desc: 'Deep understanding of local culture, traditions, and community dynamics'
              },
              {
                title: 'Program Innovation',
                desc: 'Fresh perspectives and creative approaches to cultural preservation'
              },
              {
                title: 'Research Collaboration',
                desc: 'Joint research opportunities on cultural and social development topics'
              },
              {
                title: 'Network Expansion',
                desc: 'Access to our diverse network of partners, stakeholders, and communities'
              },
              {
                title: 'Impact Measurement',
                desc: 'Rigorous monitoring and evaluation of collaborative initiatives'
              }
            ].map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-card rounded-xl p-6 shadow-md hover:shadow-lg transition-all"
              >
                <h4 className="font-semibold text-foreground mb-2 text-lg">{benefit.title}</h4>
                <p className="text-muted-foreground">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">Partnership Opportunities</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">
              We're always looking for new partners who share our vision. Here are some ways we can collaborate:
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Program Co-Creation</h3>
              <p className="text-muted-foreground mb-4">
                Design and implement cultural education, youth empowerment, or research programs together.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Joint program design and delivery</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Shared resources and expertise</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Co-branded initiatives</span>
                </li>
              </ul>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Event Collaboration</h3>
              <p className="text-muted-foreground mb-4">
                Partner with us on cultural events, conferences, and community gatherings.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Co-host cultural festivals and exhibitions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Joint symposiums and workshops</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Sponsor community events</span>
                </li>
              </ul>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Research Partnerships</h3>
              <p className="text-muted-foreground mb-4">
                Collaborate on community-based research and knowledge generation.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Joint research projects</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Data sharing agreements</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Co-authored publications</span>
                </li>
              </ul>
            </div>

            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Institutional Support</h3>
              <p className="text-muted-foreground mb-4">
                Provide financial, technical, or in-kind support for our programs.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Program funding and grants</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Technical expertise and mentorship</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">•</span>
                  <span>Resource sharing and capacity building</span>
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
            <Handshake className="w-16 h-16 mx-auto mb-6 text-accent" />
            <h2 className="text-4xl font-bold mb-6">Become a Partner</h2>
            <p className="text-xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto">
              Ready to collaborate? We'd love to explore partnership opportunities with your organization.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl"
            >
              Contact Us
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
