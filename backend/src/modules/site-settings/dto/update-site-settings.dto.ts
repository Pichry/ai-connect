import { IsObject } from 'class-validator';

export class UpdateSiteSettingsDto {
  // A flat map of { key: value } pairs to upsert. Values are strings.
  @IsObject()
  settings!: Record<string, string>;
}
