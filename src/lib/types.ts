export type EventDto = {
  id: string;
  slug: string;
  title: string;
  description: string;
  location: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number | null;
  imageUrl: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { registrations: number };
};

export type ContactMessageDto = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  createdAt: string;
};

export type MemberDto = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  interest: string | null;
  motivation: string | null;
  createdAt: string;
};

export type TeamMemberDto = {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl: string | null;
  email: string | null;
  linkedin: string | null;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PageContentDto = {
  key: string;
  heading: string;
  intro: string;
  updatedAt: string | null;
};

export type ProgramDto = {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string | null;
  icon: string;
  duration: string | null;
  participants: string | null;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type GalleryItemDto = {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PartnerDto = {
  id: string;
  name: string;
  category: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PublicationDto = {
  id: string;
  title: string;
  authors: string;
  date: string;
  category: string;
  abstract: string;
  pages: number | null;
  pdfUrl: string | null;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdvocacyFocusDto = {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type SiteSettings = Record<string, string>;

export type DonationTierDto = {
  id: string;
  amount: number;
  label: string;
  description: string;
  popular: boolean;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};
