import { PartialType } from '@nestjs/mapped-types';
import { CreateDomainTypeDto } from './create-domain-type.dto';

export class UpdateDomainTypeDto extends PartialType(CreateDomainTypeDto) { }
