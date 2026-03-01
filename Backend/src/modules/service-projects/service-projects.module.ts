import { Module } from '@nestjs/common';
import { ServiceProjectsService } from './service-projects.service';
import { ServiceProjectsController } from './service-projects.controller';
import { PrismaModule } from '../../database/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ServiceProjectsController],
    providers: [ServiceProjectsService],
    exports: [ServiceProjectsService],
})
export class ServiceProjectsModule {}
