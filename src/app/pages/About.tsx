import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Eye, Heart, Award, Users, Globe } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { api } from '../../lib/api';
import type { PageContentDto, SiteSettings } from '../../lib/types';

const DEFAULT_HERO = {
  heading: 'About IBG CBC',
  intro:
    'A youth-led movement bridging cultures, empowering communities, and creating global connections',
};

const DEFAULT_STORY =
  "Founded in 2025, the Intercultural Bridge Group (IBG CBC) emerged from a vision shared by passionate young leaders in Rwanda who recognized the need to connect local cultural heritage with global opportunities.\n\nWhat started as a small initiative has grown into a comprehensive platform for cultural education, research, advocacy, and youth empowerment. We work at the intersection of tradition and innovation, ensuring that cultural identity remains a source of strength in an increasingly connected world.\n\nToday, we're proud to serve as a bridge—connecting communities with institutions, local wisdom with global knowledge, and heritage with opportunity.";

export function About() {
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [settings, setSettings] = useState<SiteSettings>({});

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [pageData, settingsData] = await Promise.all([
          api.get<PageContentDto>('/page-content/about'),
          api.get<SiteSettings>('/site-settings'),
        ]);
        if (!active) return;
        if (pageData) setHero({ heading: pageData.heading, intro: pageData.intro });
        if (settingsData) setSettings(settingsData);
      } catch {
        // keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const storyParagraphs = (settings.about_story ?? DEFAULT_STORY)
    .split(/\n\n+/)
    .filter((p) => p.trim());

  const missionVisionValues = [
    {
      icon: Target,
      title: 'Mission',
      desc:
        settings.about_mission ??
        'To bridge local culture with global opportunities through education, research, advocacy, partnerships, and youth empowerment, fostering sustainable development and cultural preservation.',
    },
    {
      icon: Eye,
      title: 'Vision',
      desc:
        settings.about_vision ??
        'A world where cultural identity is a source of strength, communities are globally connected, and youth lead the way in creating inclusive, sustainable futures.',
    },
    {
      icon: Heart,
      title: 'Values',
      desc:
        settings.about_values ??
        'Cultural Pride • Youth Leadership • Global Collaboration • Sustainable Impact • Inclusive Growth • Innovation & Tradition',
    },
  ];

  return (
    <div className="min-h-screen pt-20">
      <section className="relative py-24 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">{hero.heading}</h1>
            <p className="text-xl text-primary-foreground/90 max-w-3xl mx-auto">
              {hero.intro}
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
              <h2 className="text-4xl font-bold text-foreground mb-6">Our Story</h2>
              <div className="space-y-4 text-lg text-muted-foreground">
                {storyParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative h-96 rounded-2xl overflow-hidden shadow-2xl"
            >
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1688661617791-55b61b4c7ae3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxMHx8QWZyaWNhbiUyMHlvdXRoJTIwY29tbXVuaXR5JTIwZ2F0aGVyaW5nJTIwY3VsdHVyYWx8ZW58MXx8fHwxNzc3NTcxNTk3fDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Our team"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-20">
            {missionVisionValues.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <item.icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-2xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">Core Values</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Heart, title: 'Cultural Pride', desc: 'Celebrating and preserving our rich heritage' },
              { icon: Users, title: 'Youth Leadership', desc: 'Empowering young people to drive change' },
              { icon: Globe, title: 'Global Collaboration', desc: 'Building bridges across borders' },
              { icon: Target, title: 'Sustainable Impact', desc: 'Creating lasting positive change' },
              { icon: Award, title: 'Excellence', desc: 'Pursuing quality in all our initiatives' },
              { icon: Heart, title: 'Inclusion', desc: 'Ensuring everyone has a voice and place' }
            ].map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-card rounded-xl p-6 shadow-md hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <value.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">{value.title}</h4>
                <p className="text-sm text-muted-foreground">{value.desc}</p>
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
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">Youth-Led Identity</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              At IBG CBC, young people aren't just participants—they're leaders, decision-makers, and change agents. We believe that youth bring fresh perspectives, innovative solutions, and authentic connections to the communities we serve.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card rounded-2xl p-8 shadow-lg">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Why Youth Leadership Matters</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Youth understand the challenges and aspirations of their generation</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Fresh perspectives drive innovation in cultural preservation</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Young leaders bridge traditional wisdom with modern approaches</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0"></div>
                  <span>Peer-to-peer connection creates authentic engagement</span>
                </li>
              </ul>
            </div>

            <div className="bg-accent/5 rounded-2xl p-8">
              <h3 className="text-2xl font-semibold text-foreground mb-4">Our Commitment</h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We ensure that youth voices are central to our governance, programming, and partnerships. Our leadership team is predominantly composed of young professionals under 30, and we actively mentor the next generation of cultural advocates.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Every initiative we launch is designed with and for youth, ensuring relevance, sustainability, and genuine impact.
              </p>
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
            <h2 className="text-4xl font-bold mb-6">Timeline</h2>
            <div className="max-w-2xl mx-auto bg-white/10 backdrop-blur-sm rounded-2xl p-8">
              <div className="space-y-6 text-left">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-20 font-bold text-accent">2025</div>
                  <div>
                    <h4 className="font-semibold mb-2">Founded</h4>
                    <p className="text-primary-foreground/80">
                      IBG CBC was established by a group of passionate youth leaders in Kigali
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-20 font-bold text-accent">2025</div>
                  <div>
                    <h4 className="font-semibold mb-2">First Programs Launch</h4>
                    <p className="text-primary-foreground/80">
                      Cultural Heritage Initiative and Youth Leadership Academy begin
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-20 font-bold text-accent">2026</div>
                  <div>
                    <h4 className="font-semibold mb-2">Growing Impact</h4>
                    <p className="text-primary-foreground/80">
                      Expanding partnerships and reaching new communities across Rwanda
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
