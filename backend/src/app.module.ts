import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AdvocacyModule } from './modules/advocacy/advocacy.module';
import { AuthModule } from './modules/auth/auth.module';
import { ContactModule } from './modules/contact/contact.module';
import { DonationTiersModule } from './modules/donation-tiers/donation-tiers.module';
import { DonationsModule } from './modules/donations/donations.module';
import { EventsModule } from './modules/events/events.module';
import { GalleryModule } from './modules/gallery/gallery.module';
import { MembersModule } from './modules/members/members.module';
import { PageContentModule } from './modules/page-content/page-content.module';
import { PartnersModule } from './modules/partners/partners.module';
import { ProgramsModule } from './modules/programs/programs.module';
import { ResearchModule } from './modules/research/research.module';
import { SiteSettingsModule } from './modules/site-settings/site-settings.module';
import { TeamModule } from './modules/team/team.module';
import { UploadsModule } from './modules/uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AdvocacyModule,
    AuthModule,
    ContactModule,
    DonationTiersModule,
    DonationsModule,
    EventsModule,
    GalleryModule,
    MembersModule,
    PageContentModule,
    PartnersModule,
    ProgramsModule,
    ResearchModule,
    SiteSettingsModule,
    TeamModule,
    UploadsModule,
  ],
})
export class AppModule {}
