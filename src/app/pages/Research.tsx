import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Calendar, User, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import type { PageContentDto, PublicationDto } from '../../lib/types';

export function Research() {
  const [publications, setPublications] = useState<PublicationDto[]>([]);
  const [content, setContent] = useState<PageContentDto>({
    key: 'research',
    heading: 'Research & Publications',
    intro:
      'Evidence-based insights driving cultural preservation and community development',
    updatedAt: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [data, pageData] = await Promise.all([
          api.get<PublicationDto[]>('/publications'),
          api.get<PageContentDto>('/page-content/research'),
        ]);
        if (!active) return;
        setPublications(data);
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
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <h2 className="text-4xl font-bold text-foreground mb-4">Our Research</h2>
            <p className="text-lg text-muted-foreground max-w-3xl">
              IBG CBC conducts community-based research to inform policy, improve programs, and advance understanding of cultural preservation and social development in Rwanda.
            </p>
          </motion.div>

          {loading ? (
            <div className="flex items-center gap-2 text-muted-foreground py-12 justify-center">
              <Loader2 className="w-5 h-5 animate-spin" /> Loading publications…
            </div>
          ) : publications.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              Publications will appear here soon.
            </p>
          ) : (
            <div className="grid gap-6">
              {publications.map((pub, index) => (
                <motion.div
                  key={pub.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-card rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all group"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-6 h-6 text-accent" />
                        </div>
                        <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                          {pub.category}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-foreground mb-3">{pub.title}</h3>
                      <p className="text-muted-foreground mb-4 leading-relaxed">{pub.abstract}</p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span>{pub.authors}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{pub.date}</span>
                        </div>
                        {pub.pages != null && (
                          <div>
                            <span>{pub.pages} pages</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {pub.pdfUrl && (
                      <div className="flex lg:flex-col gap-3">
                        <a
                          href={pub.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all inline-flex items-center gap-2 whitespace-nowrap"
                        >
                          <Download className="w-4 h-4" />
                          Download PDF
                        </a>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-20 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h2 className="text-4xl font-bold text-foreground mb-6">Become a Research Partner</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              We collaborate with universities, research institutions, and organizations worldwide. If you're interested in partnering with us on research initiatives, we'd love to hear from you.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl"
            >
              Get in Touch
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
