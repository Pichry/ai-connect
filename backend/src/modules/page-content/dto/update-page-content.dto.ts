import { IsString, MaxLength, MinLength } from 'class-validator';

export class UpdatePageContentDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  heading!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2000)
  intro!: string;
}
