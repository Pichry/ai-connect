import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

// Default copy returned for keys that have never been edited, so public pages
// always render sensible text before an admin saves anything.
const DEFAULTS: Record<string, string> = {
  // Contact page
  contact_intro:
    "Whether you're interested in our programs, looking to partner, or have questions about our work, our team is here to help.",
  contact_address: 'KG 11 Ave, Kigali\nRwanda',
  contact_email: 'info@ibgcbc.org',
  contact_email2: 'partnerships@ibgcbc.org',
  contact_phone: '+250 123 456 789',
  contact_hours:
    'Monday - Friday: 8:00 AM - 5:00 PM\nSaturday: 9:00 AM - 1:00 PM\nSunday: Closed',
  contact_map_url:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127641.74034102296!2d30.05880449726562!3d-1.9440726999999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x19dca4258ed8e797%3A0xe31253a5fc2c2a7!2sKigali%2C%20Rwanda!5e0!3m2!1sen!2sus!4v1234567890123!5m2!1sen!2sus',
  // About page
  about_story:
    "Founded in 2025, the Intercultural Bridge Group (IBG CBC) emerged from a vision shared by passionate young leaders in Rwanda who recognized the need to connect local cultural heritage with global opportunities.\n\nWhat started as a small initiative has grown into a comprehensive platform for cultural education, research, advocacy, and youth empowerment. We work at the intersection of tradition and innovation, ensuring that cultural identity remains a source of strength in an increasingly connected world.\n\nToday, we're proud to serve as a bridge—connecting communities with institutions, local wisdom with global knowledge, and heritage with opportunity.",
  about_mission:
    'To bridge local culture with global opportunities through education, research, advocacy, partnerships, and youth empowerment, fostering sustainable development and cultural preservation.',
  about_vision:
    'A world where cultural identity is a source of strength, communities are globally connected, and youth lead the way in creating inclusive, sustainable futures.',
  about_values:
    'Cultural Pride • Youth Leadership • Global Collaboration • Sustainable Impact • Inclusive Growth • Innovation & Tradition',
  // Donate page
  donate_impact_title: 'Why Your Gift Matters',
  donate_impact_text:
    'Every contribution directly supports cultural preservation, youth empowerment, and community programs across Rwanda. Your generosity helps us bridge cultures and create lasting impact.',
  // Home page — hero
  home_hero_title: 'Culture for Community Growth',
  home_hero_subtitle:
    'Bridging local culture with global opportunities through education, research, advocacy, and youth empowerment',
  home_hero_image:
    'https://images.unsplash.com/photo-1515657241610-a6b33f0f6c5a?auto=format&fit=crop&w=1080&q=80',
  // Home page — who we are
  home_about_heading: 'Who We Are',
  home_about_text:
    'Intercultural Bridge Group (IBG CBC) is a youth-led cultural organization founded in 2025, dedicated to connecting communities with global opportunities while preserving and promoting cultural identity.\n\nWe believe in the power of education, research, and partnerships to create sustainable development and empower the next generation of leaders.',
  home_about_image:
    'https://images.unsplash.com/photo-1764145177622-8317fbfe1877?auto=format&fit=crop&w=1080&q=80',
  // Home page — what we do (section headings)
  home_whatwedo_heading: 'What We Do',
  home_whatwedo_subtitle:
    'Our comprehensive approach to cultural preservation and community development',
  // Home page — featured initiative
  home_featured_badge: 'Featured Initiative',
  home_featured_title: 'Rwanda Diplomatic Charity Bazaar',
  home_featured_text:
    "An annual celebration bringing together diplomats, cultural leaders, and communities to showcase Rwanda's rich heritage while supporting local artisans and charitable causes.",
  home_featured_image:
    'https://images.unsplash.com/photo-1544476613-2d380afc7691?auto=format&fit=crop&w=1080&q=80',
  // Home page — impact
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
  // Home page — programs section headings
  home_programs_heading: 'Our Programs',
  home_programs_subtitle:
    'Comprehensive initiatives designed to empower and connect communities',
  // Home page — closing CTA
  home_cta_title: 'Join us in building bridges between communities and the world',
  home_cta_text:
    "Whether you're looking to volunteer, partner, or learn more about our work, we'd love to hear from you.",
};

@Injectable()
export class SiteSettingsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Returns all settings merged over the defaults, as a flat { key: value } map. */
  async getAll(): Promise<Record<string, string>> {
    const rows = await this.prisma.siteSetting.findMany();
    const merged: Record<string, string> = { ...DEFAULTS };
    for (const row of rows) merged[row.key] = row.value;
    return merged;
  }

  async upsertMany(settings: Record<string, string>): Promise<Record<string, string>> {
    const entries = Object.entries(settings);
    await this.prisma.$transaction(
      entries.map(([key, value]) =>
        this.prisma.siteSetting.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value) },
        }),
      ),
    );
    return this.getAll();
  }
}
