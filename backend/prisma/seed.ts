import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function daysFromNow(days: number, hour = 9): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

const events = [
  {
    slug: 'cultural-bridges-summit-2026',
    title: 'Cultural Bridges Summit 2026',
    description:
      'A three-day gathering of youth leaders, cultural ambassadors, and policymakers exploring how Rwanda can preserve heritage while embracing global collaboration.',
    location: 'Kigali Convention Centre, Rwanda',
    startsAt: daysFromNow(21, 9),
    endsAt: daysFromNow(23, 17),
    capacity: 200,
    imageUrl:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'youth-storytelling-workshop',
    title: 'Youth Storytelling Workshop',
    description:
      'Hands-on workshop helping young Rwandans capture their family histories through audio, photography and short-form writing.',
    location: 'IBG CBC HQ, KG 11 Ave, Kigali',
    startsAt: daysFromNow(7, 14),
    endsAt: daysFromNow(7, 17),
    capacity: 30,
    imageUrl:
      'https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'community-research-launch',
    title: 'Community Research Launch',
    description:
      'Public launch of our community-led research report on cross-cultural collaboration in East Africa, with panel discussion and Q&A.',
    location: 'University of Rwanda, Huye Campus',
    startsAt: daysFromNow(45, 16),
    endsAt: daysFromNow(45, 19),
    capacity: 120,
    imageUrl:
      'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'partnership-roundtable-2025',
    title: 'Partnership Roundtable 2025',
    description:
      'Past invite-only convening of partner organizations to align on 2026 priorities, funding strategy, and joint programs.',
    location: 'Marriott Kigali',
    startsAt: daysFromNow(-30, 9),
    endsAt: daysFromNow(-30, 13),
    capacity: 50,
    imageUrl:
      'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'heritage-day-2025',
    title: 'Heritage Day 2025',
    description:
      'Annual community celebration of Rwandan heritage with performances, food, exhibitions and youth showcases.',
    location: 'Amahoro Stadium, Kigali',
    startsAt: daysFromNow(-90, 10),
    endsAt: daysFromNow(-90, 20),
    capacity: 1000,
    imageUrl:
      'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1200&q=80',
  },
];

const teamMembers = [
  {
    name: 'Marie Uwase',
    role: 'Executive Director',
    bio: 'Cultural advocate with 8+ years of experience in community development and youth empowerment.',
    imageUrl:
      'https://images.unsplash.com/photo-1602306115889-fe8d26d2439a?auto=format&fit=crop&w=1080&q=80',
    order: 1,
  },
  {
    name: 'Jean-Paul Nkurunziza',
    role: 'Programs Director',
    bio: 'Education specialist passionate about bridging traditional knowledge with modern learning approaches.',
    imageUrl:
      'https://images.unsplash.com/photo-1771412183395-05cbcc157ae9?auto=format&fit=crop&w=1080&q=80',
    order: 2,
  },
  {
    name: 'Claudine Mukamana',
    role: 'Research Lead',
    bio: 'Social researcher focused on community-based participatory research and cultural preservation.',
    imageUrl:
      'https://images.unsplash.com/photo-1771412192398-d1b5f6979e89?auto=format&fit=crop&w=1080&q=80',
    order: 3,
  },
  {
    name: 'Patrick Habimana',
    role: 'Advocacy Coordinator',
    bio: 'Policy expert advocating for cultural rights and inclusive development at national and international levels.',
    imageUrl:
      'https://images.unsplash.com/photo-1761039808115-77b271985e47?auto=format&fit=crop&w=1080&q=80',
    order: 4,
  },
  {
    name: 'Grace Umutoni',
    role: 'Partnerships Manager',
    bio: 'Experienced in building strategic partnerships with international organizations and local institutions.',
    imageUrl:
      'https://images.unsplash.com/photo-1764145177622-8317fbfe1877?auto=format&fit=crop&w=1080&q=80',
    order: 5,
  },
  {
    name: 'Emmanuel Ngabo',
    role: 'Events Coordinator',
    bio: 'Creative event planner with expertise in cultural festivals and community engagement activities.',
    imageUrl:
      'https://images.unsplash.com/photo-1695131497312-840df5e15e5b?auto=format&fit=crop&w=1080&q=80',
    order: 6,
  },
];

const programs = [
  {
    title: 'Cultural Heritage Initiative',
    category: 'Education',
    description:
      'Preserving and promoting traditional arts, music, dance, and crafts through interactive workshops, exhibitions, and community events.',
    imageUrl:
      'https://images.unsplash.com/photo-1678225894160-9773315a6f44?auto=format&fit=crop&w=1080&q=80',
    icon: 'BookOpen',
    duration: 'Ongoing',
    participants: '200+',
    order: 1,
  },
  {
    title: 'Youth Leadership Academy',
    category: 'Empowerment',
    description:
      'A comprehensive program building skills in leadership, communication, project management, and community organizing for young changemakers.',
    imageUrl:
      'https://images.unsplash.com/photo-1771412198236-c2a5a5778fb8?auto=format&fit=crop&w=1080&q=80',
    icon: 'Users',
    duration: '6 months',
    participants: '150+',
    order: 2,
  },
  {
    title: 'Global Exchange Program',
    category: 'Partnerships',
    description:
      'Connecting local communities with international institutions, creating opportunities for cultural exchange and collaborative learning.',
    imageUrl:
      'https://images.unsplash.com/photo-1509099896299-af46ad97ff57?auto=format&fit=crop&w=1080&q=80',
    icon: 'Globe',
    duration: 'Year-round',
    participants: '100+',
    order: 3,
  },
  {
    title: 'Community Research Fellows',
    category: 'Research',
    description:
      'Training young researchers to conduct community-based studies on cultural preservation, social development, and policy advocacy.',
    imageUrl:
      'https://images.unsplash.com/photo-1627423896085-e3e694d88e40?auto=format&fit=crop&w=1080&q=80',
    icon: 'Target',
    duration: '1 year',
    participants: '50+',
    order: 4,
  },
  {
    title: 'Artisan Empowerment Network',
    category: 'Partnerships',
    description:
      'Supporting local artisans with business training, market access, and fair trade partnerships to sustain traditional crafts.',
    imageUrl:
      'https://images.unsplash.com/photo-1506682332771-2a887a4387a8?auto=format&fit=crop&w=1080&q=80',
    icon: 'Award',
    duration: 'Ongoing',
    participants: '80+',
    order: 5,
  },
  {
    title: 'Cultural Ambassadors Program',
    category: 'Education',
    description:
      "Training youth to become cultural ambassadors who share Rwanda's heritage at schools, events, and international platforms.",
    imageUrl:
      'https://images.unsplash.com/photo-1764145177622-8317fbfe1877?auto=format&fit=crop&w=1080&q=80',
    icon: 'Calendar',
    duration: '3 months',
    participants: '120+',
    order: 6,
  },
];

const galleryItems = [
  {
    title: 'Traditional Dance Performance',
    category: 'Events',
    imageUrl:
      'https://images.unsplash.com/photo-1764145144753-922ae256714b?auto=format&fit=crop&w=1080&q=80',
    order: 1,
  },
  {
    title: 'Youth Leadership Workshop',
    category: 'Programs',
    imageUrl:
      'https://images.unsplash.com/photo-1764145177622-8317fbfe1877?auto=format&fit=crop&w=1080&q=80',
    order: 2,
  },
  {
    title: 'Cultural Festival',
    category: 'Events',
    imageUrl:
      'https://images.unsplash.com/photo-1544476613-2d380afc7691?auto=format&fit=crop&w=1080&q=80',
    order: 3,
  },
  {
    title: 'Community Celebration',
    category: 'Events',
    imageUrl:
      'https://images.unsplash.com/photo-1515657241610-a6b33f0f6c5a?auto=format&fit=crop&w=1080&q=80',
    order: 4,
  },
  {
    title: 'Group Activities',
    category: 'Programs',
    imageUrl:
      'https://images.unsplash.com/photo-1509099896299-af46ad97ff57?auto=format&fit=crop&w=1080&q=80',
    order: 5,
  },
  {
    title: 'Traditional Music',
    category: 'Culture',
    imageUrl:
      'https://images.unsplash.com/photo-1678225894160-9773315a6f44?auto=format&fit=crop&w=1080&q=80',
    order: 6,
  },
  {
    title: 'Education Session',
    category: 'Programs',
    imageUrl:
      'https://images.unsplash.com/photo-1771412198236-c2a5a5778fb8?auto=format&fit=crop&w=1080&q=80',
    order: 7,
  },
  {
    title: 'Community Learning',
    category: 'Programs',
    imageUrl:
      'https://images.unsplash.com/photo-1627423896085-e3e694d88e40?auto=format&fit=crop&w=1080&q=80',
    order: 8,
  },
  {
    title: 'Local Artisan',
    category: 'Culture',
    imageUrl:
      'https://images.unsplash.com/photo-1506682332771-2a887a4387a8?auto=format&fit=crop&w=1080&q=80',
    order: 9,
  },
];

const partners = [
  { name: 'UNESCO Rwanda', category: 'International Organizations', order: 1 },
  { name: 'British Council Rwanda', category: 'International Organizations', order: 2 },
  { name: 'Alliance Française', category: 'International Organizations', order: 3 },
  { name: 'Goethe-Institut', category: 'International Organizations', order: 4 },
  { name: 'African Union Cultural Programs', category: 'International Organizations', order: 5 },
  { name: 'Ministry of Youth and Culture', category: 'Government Institutions', order: 6 },
  { name: 'Rwanda Development Board', category: 'Government Institutions', order: 7 },
  { name: 'National Commission for UNESCO', category: 'Government Institutions', order: 8 },
  { name: 'City of Kigali', category: 'Government Institutions', order: 9 },
  { name: 'Rwanda Arts Initiative', category: 'Government Institutions', order: 10 },
  { name: 'University of Rwanda', category: 'Educational Institutions', order: 11 },
  { name: 'African Leadership University', category: 'Educational Institutions', order: 12 },
  { name: 'Kepler', category: 'Educational Institutions', order: 13 },
  { name: 'Institut Catholique de Kabgayi', category: 'Educational Institutions', order: 14 },
  { name: 'Akilah Institute', category: 'Educational Institutions', order: 15 },
  { name: 'Rwanda Youth in Agribusiness Forum', category: 'Civil Society Organizations', order: 16 },
  { name: 'Never Again Rwanda', category: 'Civil Society Organizations', order: 17 },
  { name: 'Health Development Initiative', category: 'Civil Society Organizations', order: 18 },
  { name: 'Imbuto Foundation', category: 'Civil Society Organizations', order: 19 },
  { name: 'Legal Aid Forum', category: 'Civil Society Organizations', order: 20 },
];

const publications = [
  {
    title: 'Cultural Preservation in the Digital Age: A Rwanda Case Study',
    authors: 'IBG CBC Research Team',
    date: 'March 2026',
    category: 'Cultural Studies',
    abstract:
      'An examination of how digital technologies can support traditional cultural preservation efforts in Rwanda.',
    pages: 45,
    order: 1,
  },
  {
    title: 'Youth-Led Development: Impact Assessment of Community Programs',
    authors: 'Dr. Marie Uwase, Jean-Paul Nkurunziza',
    date: 'January 2026',
    category: 'Social Development',
    abstract:
      'Analyzing the effectiveness of youth-led initiatives in driving sustainable community development.',
    pages: 32,
    order: 2,
  },
  {
    title: 'Traditional Arts and Economic Empowerment in Rwanda',
    authors: 'Claudine Mukamana, IBG CBC',
    date: 'December 2025',
    category: 'Economic Development',
    abstract:
      'Exploring the economic potential of traditional arts and crafts for local artisan communities.',
    pages: 38,
    order: 3,
  },
  {
    title: 'Intercultural Dialogue: Building Bridges Through Education',
    authors: 'IBG CBC Education Team',
    date: 'October 2025',
    category: 'Education',
    abstract:
      'Best practices for fostering intercultural understanding through educational programs.',
    pages: 28,
    order: 4,
  },
  {
    title: 'Policy Recommendations for Cultural Heritage Preservation',
    authors: 'IBG CBC Policy Team',
    date: 'September 2025',
    category: 'Policy',
    abstract:
      'Evidence-based recommendations for government policies supporting cultural preservation.',
    pages: 52,
    order: 5,
  },
  {
    title: 'Gender and Cultural Leadership in Rwanda',
    authors: 'Dr. Grace Umutoni',
    date: 'July 2025',
    category: 'Gender Studies',
    abstract:
      "Examining women's roles in cultural preservation and community leadership.",
    pages: 40,
    order: 6,
  },
];

const advocacyFocuses = [
  {
    icon: 'Heart',
    title: 'Cultural Rights',
    description:
      'Advocating for the recognition and protection of cultural rights as fundamental human rights.',
    order: 1,
  },
  {
    icon: 'Users',
    title: 'Youth Inclusion',
    description:
      'Ensuring young people have a voice in policy decisions that affect their communities and futures.',
    order: 2,
  },
  {
    icon: 'Globe',
    title: 'Cultural Diversity',
    description:
      "Promoting policies that celebrate and preserve Rwanda's rich cultural diversity.",
    order: 3,
  },
  {
    icon: 'Scale',
    title: 'Equitable Access',
    description:
      'Championing equal access to cultural education and opportunities for all communities.',
    order: 4,
  },
  {
    icon: 'Lightbulb',
    title: 'Innovation in Tradition',
    description:
      'Supporting policies that enable traditional practices to thrive in modern contexts.',
    order: 5,
  },
  {
    icon: 'Megaphone',
    title: 'Community Voice',
    description:
      'Amplifying grassroots perspectives in national and international cultural dialogues.',
    order: 6,
  },
];

const donationTiers = [
  { amount: 5, label: '$5', description: 'Supports 1 youth in a workshop', order: 1 },
  { amount: 10, label: '$10', description: 'Sponsors cultural learning materials', popular: true, order: 2 },
  { amount: 25, label: '$25', description: 'Funds a community event', order: 3 },
  { amount: 50, label: '$50', description: 'Supports full year program', order: 4 },
];

async function main() {
  for (const event of events) {
    await prisma.event.upsert({
      where: { slug: event.slug },
      update: event,
      create: event,
    });
  }
  console.log(`Seeded ${events.length} events.`);

  for (const member of teamMembers) {
    // Upsert by name so re-seeding doesn't create duplicates.
    const existing = await prisma.teamMember.findFirst({
      where: { name: member.name },
    });
    if (existing) {
      await prisma.teamMember.update({ where: { id: existing.id }, data: member });
    } else {
      await prisma.teamMember.create({ data: member });
    }
  }
  console.log(`Seeded ${teamMembers.length} team members.`);

  for (const program of programs) {
    const existing = await prisma.program.findFirst({
      where: { title: program.title },
    });
    if (existing) {
      await prisma.program.update({ where: { id: existing.id }, data: program });
    } else {
      await prisma.program.create({ data: program });
    }
  }
  console.log(`Seeded ${programs.length} programs.`);

  for (const item of galleryItems) {
    const existing = await prisma.galleryItem.findFirst({
      where: { title: item.title },
    });
    if (existing) {
      await prisma.galleryItem.update({ where: { id: existing.id }, data: item });
    } else {
      await prisma.galleryItem.create({ data: item });
    }
  }
  console.log(`Seeded ${galleryItems.length} gallery items.`);

  for (const partner of partners) {
    const existing = await prisma.partner.findFirst({ where: { name: partner.name } });
    if (existing) {
      await prisma.partner.update({ where: { id: existing.id }, data: partner });
    } else {
      await prisma.partner.create({ data: partner });
    }
  }
  console.log(`Seeded ${partners.length} partners.`);

  for (const pub of publications) {
    const existing = await prisma.publication.findFirst({ where: { title: pub.title } });
    if (existing) {
      await prisma.publication.update({ where: { id: existing.id }, data: pub });
    } else {
      await prisma.publication.create({ data: pub });
    }
  }
  console.log(`Seeded ${publications.length} publications.`);

  for (const focus of advocacyFocuses) {
    const existing = await prisma.advocacyFocus.findFirst({ where: { title: focus.title } });
    if (existing) {
      await prisma.advocacyFocus.update({ where: { id: existing.id }, data: focus });
    } else {
      await prisma.advocacyFocus.create({ data: focus });
    }
  }
  console.log(`Seeded ${advocacyFocuses.length} advocacy focus areas.`);

  const pages = [
    {
      key: 'team',
      heading: 'Our Team',
      intro:
        'Meet the passionate individuals driving cultural preservation and community empowerment.',
    },
    {
      key: 'programs',
      heading: 'Our Programs',
      intro:
        'Comprehensive initiatives designed to empower communities, preserve culture, and create lasting impact.',
    },
    {
      key: 'gallery',
      heading: 'Gallery',
      intro:
        'Capturing moments of cultural celebration, community engagement, and youth empowerment.',
    },
    {
      key: 'partners',
      heading: 'Our Partners',
      intro: 'Collaborating with local and global institutions to amplify our impact.',
    },
    {
      key: 'research',
      heading: 'Research & Publications',
      intro:
        'Evidence-based insights driving cultural preservation and community development.',
    },
    {
      key: 'advocacy',
      heading: 'Advocacy',
      intro:
        'Amplifying community voices and driving policy change for cultural preservation and inclusion.',
    },
  ];
  pages.push(
    {
      key: 'about',
      heading: 'About IBG CBC',
      intro:
        'A youth-led movement bridging cultures, empowering communities, and creating global connections.',
    },
    {
      key: 'contact',
      heading: 'Contact Us',
      intro:
        "We'd love to hear from you. Reach out with questions, partnership inquiries, or just to say hello.",
    },
    {
      key: 'donate',
      heading: 'Support Our Mission',
      intro: 'Your generosity fuels cultural preservation and youth empowerment.',
    },
  );
  for (const page of pages) {
    await prisma.pageContent.upsert({
      where: { key: page.key },
      update: {},
      create: page,
    });
  }
  console.log(`Seeded ${pages.length} page content entries.`);

  for (const tier of donationTiers) {
    const existing = await prisma.donationTier.findFirst({ where: { amount: tier.amount } });
    if (existing) {
      await prisma.donationTier.update({ where: { id: existing.id }, data: tier });
    } else {
      await prisma.donationTier.create({ data: tier });
    }
  }
  console.log(`Seeded ${donationTiers.length} donation tiers.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
