import { motion } from 'framer-motion';
import { Heart, Users, Briefcase, Handshake, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { ApplyDialog } from '../components/ApplyDialog';
import { ImageWithFallback } from '../components/ImageWithFallback';

const opportunities = [
  {
    icon: Heart,
    title: 'Volunteer',
    image: 'https://images.unsplash.com/photo-1509099896299-af46ad97ff57?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHw1fHxBZnJpY2FuJTIweW91dGglMjBjb21tdW5pdHklMjBnYXRoZXJpbmclMjBjdWx0dXJhbHxlbnwxfHx8fDE3Nzc1NzE1OTd8MA&ixlib=rb-4.1.0&q=80&w=1080',
    desc: 'Make a difference in your community by volunteering with our programs and events.',
    benefits: [
      'Gain hands-on experience in community development',
      'Connect with like-minded individuals',
      'Build valuable skills and network',
      'Contribute to cultural preservation'
    ],
    requirements: [
      'Passion for cultural preservation',
      'Commitment of at least 10 hours per month',
      'Strong communication skills',
      'Team player mindset'
    ]
  },
  {
    icon: Users,
    title: 'Intern',
    image: 'https://images.unsplash.com/photo-1771412198236-c2a5a5778fb8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHw0fHxlZHVjYXRpb24lMjBsZWFybmluZyUyMHlvdXRoJTIwZW1wb3dlcm1lbnR8ZW58MXx8fHwxNzc3NTcxNTk4fDA&ixlib=rb-4.1.0&q=80&w=1080',
    desc: 'Launch your career in social impact with structured internship programs across our departments.',
    benefits: [
      'Mentorship from experienced professionals',
      'Real-world project experience',
      'Certificate of completion',
      'Potential for future employment'
    ],
    requirements: [
      'Current student or recent graduate',
      'Relevant field of study',
      '3-6 month commitment',
      'Strong research and writing skills'
    ]
  },
  {
    icon: Handshake,
    title: 'Partner',
    image: 'https://images.unsplash.com/photo-1544476613-2d380afc7691?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwzfHxBZnJpY2FuJTIweW91dGglMjBjb21tdW5pdHklMjBnYXRoZXJpbmclMjBjdWx0dXJhbHxlbnwxfHx8fDE3Nzc1NzE1OTd8MA&ixlib=rb-4.1.0&q=80&w=1080',
    desc: 'Collaborate with us to amplify impact through institutional partnerships and joint initiatives.',
    benefits: [
      'Access to community networks',
      'Joint program development',
      'Shared resources and expertise',
      'Enhanced visibility and credibility'
    ],
    requirements: [
      'Aligned mission and values',
      'Established organization or institution',
      'Commitment to sustainable partnership',
      'Resource contribution capability'
    ]
  },
  {
    icon: Briefcase,
    title: 'Sponsor',
    image: 'https://images.unsplash.com/photo-1515657241610-a6b33f0f6c5a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHw0fHxBZnJpY2FuJTIweW91dGglMjBjb21tdW5pdHklMjBnYXRoZXJpbmclMjBjdWx0dXJhbHxlbnwxfHx8fDE3Nzc1NzE1OTd8MA&ixlib=rb-4.1.0&q=80&w=1080',
    desc: 'Support our mission through financial sponsorship and help us expand our reach and impact.',
    benefits: [
      'Brand visibility at events and programs',
      'Recognition in publications',
      'CSR impact reporting',
      'Exclusive partnership opportunities'
    ],
    requirements: [
      'Financial contribution capacity',
      'Alignment with our values',
      'Long-term commitment preferred',
      'Interest in social impact'
    ]
  }
];

export function Join() {
  const [openInterest, setOpenInterest] = useState<string | null>(null);

  return (
    <div className="min-h-screen pt-20">
      <section className="relative py-24 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Join Us</h1>
            <p className="text-xl text-primary-foreground/90 max-w-3xl mx-auto">
              Be part of a movement bridging cultures and empowering communities across Rwanda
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
            <h2 className="text-4xl font-bold text-foreground mb-4">Ways to Get Involved</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you're an individual looking to volunteer or an organization seeking partnership, there's a place for you at IBG CBC
            </p>
          </motion.div>

          <div className="space-y-16">
            {opportunities.map((opportunity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="bg-card rounded-3xl overflow-hidden shadow-2xl">
                  <div className="grid md:grid-cols-5 gap-0">
                    <div className="md:col-span-2 relative h-64 md:h-auto">
                      <ImageWithFallback
                        src={opportunity.image}
                        alt={opportunity.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-card/50 md:to-card"></div>
                    </div>
                    <div className="md:col-span-3 p-8 md:p-12">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <opportunity.icon className="w-7 h-7 text-accent" />
                        </div>
                        <h3 className="text-3xl font-bold text-foreground">{opportunity.title}</h3>
                      </div>
                      <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                        {opportunity.desc}
                      </p>

                      <div className="grid sm:grid-cols-2 gap-6 mb-8">
                        <div>
                          <h4 className="font-semibold text-foreground mb-3">Benefits</h4>
                          <ul className="space-y-2">
                            {opportunity.benefits.map((benefit, bIndex) => (
                              <li key={bIndex} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <div className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 flex-shrink-0"></div>
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-semibold text-foreground mb-3">Requirements</h4>
                          <ul className="space-y-2">
                            {opportunity.requirements.map((req, rIndex) => (
                              <li key={rIndex} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0"></div>
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <button
                        onClick={() => setOpenInterest(opportunity.title)}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-md hover:shadow-lg"
                      >
                        Apply Now <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-card rounded-2xl p-8 md:p-12 shadow-lg"
          >
            <h2 className="text-3xl font-bold text-foreground mb-6 text-center">Application Process</h2>
            <div className="grid sm:grid-cols-4 gap-8">
              {[
                { step: '1', title: 'Apply', desc: 'Submit your application via our online form' },
                { step: '2', title: 'Review', desc: 'We review applications on a rolling basis' },
                { step: '3', title: 'Interview', desc: 'Selected candidates are invited for interview' },
                { step: '4', title: 'Onboarding', desc: 'Begin your journey with orientation and training' }
              ].map((item, index) => (
                <div key={index} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-accent text-accent-foreground flex items-center justify-center mx-auto mb-3 text-xl font-bold">
                    {item.step}
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{item.title}</h4>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-primary text-primary-foreground">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold mb-6">Questions?</h2>
            <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
              If you have questions about joining IBG CBC or would like to discuss custom partnership opportunities, we'd love to hear from you.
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

      <ApplyDialog
        open={openInterest !== null}
        onOpenChange={(open) => setOpenInterest(open ? openInterest : null)}
        interest={openInterest ?? ''}
      />
    </div>
  );
}
