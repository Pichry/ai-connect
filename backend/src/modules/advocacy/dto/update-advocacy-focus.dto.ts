import { PartialType } from '@nestjs/mapped-types';
import { CreateAdvocacyFocusDto } from './create-advocacy-focus.dto';

export class UpdateAdvocacyFocusDto extends PartialType(CreateAdvocacyFocusDto) {}
