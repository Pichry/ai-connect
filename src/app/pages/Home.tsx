import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { ArrowRight, Users, BookOpen, Megaphone, Calendar, Heart, Handshake, Globe, Award, Target } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { api } from '../../lib/api';
import type { ProgramDto, SiteSettings } from '../../lib/types';

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 }
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

// Fallback copy so the page renders fully even before the API responds.
const DEFAULTS: Record<string, string> = {
  home_hero_title: 'Culture for Community Growth',
  home_hero_subtitle:
    'Bridging local culture with global opportunities through education, research, advocacy, and youth empowerment',
  home_hero_image:
    'https://images.unsplash.com/photo-1515657241610-a6b33f0f6c5a?auto=format&fit=crop&w=1080&q=80',
  home_about_heading: 'Who We Are',
  home_about_text:
    'Intercultural Bridge Group (IBG CBC) is a youth-led cultural organization founded in 2025, dedicated to connecting communities with global opportunities while preserving and promoting cultural identity.\n\nWe believe in the power of education, research, and partnerships to create sustainable development and empower the next generation of leaders.',
  home_about_image:
    'https://images.unsplash.com/photo-1764145177622-8317fbfe1877?auto=format&fit=crop&w=1080&q=80',
  home_whatwedo_heading: 'What We Do',
  home_whatwedo_subtitle:
    'Our comprehensive approach to cultural preservation and community development',
  home_featured_badge: 'Featured Initiative',
  home_featured_title: 'Rwanda Diplomatic Charity Bazaar',
  home_featured_text:
    "An annual celebration bringing together diplomats, cultural leaders, and communities to showcase Rwanda's rich heritage while supporting local artisans and charitable causes.",
  home_featured_image:
    'https://images.unsplash.com/photo-1544476613-2d380afc7691?auto=format&fit=crop&w=1080&q=80',
  home_impact_heading: 'Our Impact',
  home_impact_subtitle: 'Making a real difference in communities across Rwanda',
  home_stat1_number: '500+',
  home_stat1_label: 'Youth Empowered',
  home_stat2_number: '25+',
  home_stat2_label: 'Events Hosted',
  home_stat3_number: '15+',
  home_stat3_label: 'Partner Organizations',
  home_stat4_number: '10+',
  home_stat4_label: 'Research Publications',
  home_programs_heading: 'Our Programs',
  home_programs_subtitle:
    'Comprehensive initiatives designed to empower and connect communities',
  home_cta_title: 'Join us in building bridges between communities and the world',
  home_cta_text:
    "Whether you're looking to volunteer, partner, or learn more about our work, we'd love to hear from you.",
};

const WHAT_WE_DO = [
  { icon: BookOpen, title: 'Cultural Education', desc: 'Preserving heritage through learning programs and workshops' },
  { icon: Target, title: 'Research', desc: 'Evidence-based insights for cultural and social development' },
  { icon: Megaphone, title: 'Advocacy', desc: 'Amplifying voices for cultural inclusion and policy change' },
  { icon: Calendar, title: 'Events', desc: 'Creating spaces for cultural exchange and celebration' },
  { icon: Users, title: 'Youth Empowerment', desc: 'Building skills and leadership in young people' },
  { icon: Handshake, title: 'Partnerships', desc: 'Connecting communities with global institutions' },
];

export function Home() {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [programs, setPrograms] = useState<ProgramDto[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [settingsData, programsData] = await Promise.all([
          api.get<SiteSettings>('/site-settings'),
          api.get<ProgramDto[]>('/programs'),
        ]);
        if (!active) return;
        if (settingsData) setSettings(settingsData);
        if (programsData) setPrograms(programsData);
      } catch {
        // keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const s = (key: string) => settings[key] ?? DEFAULTS[key] ?? '';
  const aboutParagraphs = s('home_about_text').split(/\n\n+/).filter((p) => p.trim());

  const impactStats = [
    { number: s('home_stat1_number'), label: s('home_stat1_label'), icon: Users },
    { number: s('home_stat2_number'), label: s('home_stat2_label'), icon: Calendar },
    { number: s('home_stat3_number'), label: s('home_stat3_label'), icon: Handshake },
    { number: s('home_stat4_number'), label: s('home_stat4_label'), icon: Award },
  ];

  // Show the first three published programs; fall back to defaults if none yet.
  const featuredPrograms = useMemo(() => {
    if (programs.length > 0) {
      return programs.slice(0, 3).map((p) => ({
        title: p.title,
        category: p.category,
        image: p.imageUrl ?? '',
        desc: p.description,
      }));
    }
    return [
      {
        title: 'Cultural Heritage Initiative',
        category: 'Education',
        image: 'https://images.unsplash.com/photo-1678225894160-9773315a6f44?auto=format&fit=crop&w=1080&q=80',
        desc: 'Preserving traditional arts, music, and crafts through workshops and exhibitions',
      },
      {
        title: 'Youth Leadership Academy',
        category: 'Empowerment',
        image: 'https://images.unsplash.com/photo-1771412198236-c2a5a5778fb8?auto=format&fit=crop&w=1080&q=80',
        desc: 'Building skills in leadership, communication, and project management',
      },
      {
        title: 'Global Exchange Program',
        category: 'Partnerships',
        image: 'https://images.unsplash.com/photo-1509099896299-af46ad97ff57?auto=format&fit=crop&w=1080&q=80',
        desc: 'Connecting local communities with international institutions and opportunities',
      },
    ];
  }, [programs]);

  return (
    <div className="min-h-screen">
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <ImageWithFallback
            src={s('home_hero_image')}
            alt="Community gathering"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-primary/80 via-primary/70 to-primary/90"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="space-y-6"
          >
            <motion.h1
              variants={fadeInUp}
              className="text-5xl md:text-7xl font-bold text-white leading-tight"
            >
              {s('home_hero_title')}
            </motion.h1>
            <motion.p
              variants={fadeInUp}
              className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto"
            >
              {s('home_hero_subtitle')}
            </motion.p>
            <motion.div
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-6"
            >
              <Link
                to="/programs"
                className="px-8 py-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 inline-flex items-center justify-center gap-2"
              >
                Join Programs <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/partners"
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-lg hover:bg-white/20 transition-all inline-flex items-center justify-center gap-2"
              >
                Partner With Us
              </Link>
              <Link
                to="/about"
                className="px-8 py-4 bg-transparent text-white border-2 border-white/50 rounded-lg hover:border-white transition-all inline-flex items-center justify-center gap-2"
              >
                Learn More
              </Link>
            </motion.div>
          </motion.div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/50 flex items-start justify-center p-2">
            <div className="w-1.5 h-2 bg-white/70 rounded-full"></div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">{s('home_about_heading')}</h2>
              {aboutParagraphs.map((para, i) => (
                <p key={i} className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  {para}
                </p>
              ))}
              <Link to="/about" className="inline-flex items-center gap-2 text-accent hover:text-accent/80 font-medium mt-6">
                Read Our Story <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative h-96 rounded-2xl overflow-hidden shadow-2xl"
            >
              <ImageWithFallback
                src={s('home_about_image')}
                alt="Our community"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">{s('home_whatwedo_heading')}</h2>
            <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">
              {s('home_whatwedo_subtitle')}
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {WHAT_WE_DO.map((item, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="bg-white/10 backdrop-blur-sm p-8 rounded-xl hover:bg-white/15 transition-all group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-lg bg-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <item.icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                <p className="text-primary-foreground/80">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-accent/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="relative h-80 md:h-auto">
                <ImageWithFallback
                  src={s('home_featured_image')}
                  alt={s('home_featured_title')}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent"></div>
              </div>
              <div className="p-10 md:p-12 flex flex-col justify-center">
                <div className="inline-block px-4 py-1.5 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4 w-fit">
                  {s('home_featured_badge')}
                </div>
                <h3 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                  {s('home_featured_title')}
                </h3>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  {s('home_featured_text')}
                </p>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 text-accent hover:text-accent/80 font-medium"
                >
                  Learn More About This Event <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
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
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{s('home_impact_heading')}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {s('home_impact_subtitle')}
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {impactStats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-6 h-6 text-accent" />
                </div>
                <div className="text-4xl md:text-5xl font-bold text-accent mb-2">{stat.number}</div>
                <div className="text-muted-foreground">{stat.label}</div>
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
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{s('home_programs_heading')}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {s('home_programs_subtitle')}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPrograms.map((program, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all group cursor-pointer"
              >
                <div className="relative h-56 overflow-hidden">
                  <ImageWithFallback
                    src={program.image}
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
                  <h3 className="text-xl font-semibold text-foreground mb-2">{program.title}</h3>
                  <p className="text-muted-foreground mb-4">{program.desc}</p>
                  <Link
                    to="/programs"
                    className="text-accent hover:text-accent/80 font-medium inline-flex items-center gap-1"
                  >
                    Learn More <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-all shadow-md hover:shadow-lg"
            >
              View All Programs <ArrowRight className="w-5 h-5" />
            </Link>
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
            <Globe className="w-16 h-16 mx-auto mb-6 text-accent" />
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              {s('home_cta_title')}
            </h2>
            <p className="text-xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto">
              {s('home_cta_text')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/join"
                className="px-8 py-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl inline-flex items-center justify-center gap-2"
              >
                Get Involved <Heart className="w-5 h-5" />
              </Link>
              <Link
                to="/contact"
                className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-lg hover:bg-white/20 transition-all inline-flex items-center justify-center gap-2"
              >
                Contact Us
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
