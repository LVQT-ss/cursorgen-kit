import { Module } from '@nestjs/common';
import { DomainTypesService } from './domain-types.service';
import { DomainTypesController } from './domain-types.controller';
import { PrismaModule } from '../../database/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [DomainTypesController],
    providers: [DomainTypesService],
    exports: [DomainTypesService],
})
export class DomainTypesModule { }
