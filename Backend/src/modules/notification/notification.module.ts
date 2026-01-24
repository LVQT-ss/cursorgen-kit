import { Module } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { PrismaService } from '../../database/prisma.service';
import { ChatModule } from '../chat/chat.module';

@Module({
    imports: [ChatModule], // Import ChatModule to use ChatGateway (if exported) or we will update ChatModule to export it
    controllers: [NotificationController],
    providers: [NotificationService, PrismaService],
    exports: [NotificationService],
})
export class NotificationModule { }
