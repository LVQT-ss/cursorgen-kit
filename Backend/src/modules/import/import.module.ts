import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ImportService } from './import.service';
import { ImportController } from './import.controller';
import { PrismaModule } from '../../database/prisma.module';

@Module({
    imports: [PrismaModule, ConfigModule],
    controllers: [ImportController],
    providers: [ImportService],
    exports: [ImportService],
})
export class ImportModule { }
