import { Module, forwardRef } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import { PrismaService } from '../../database/prisma.service';
import { NotificationModule } from '../notification/notification.module';

@Module({
    imports: [forwardRef(() => NotificationModule)],
    controllers: [ChatController],
    providers: [ChatService, ChatGateway, PrismaService],
    exports: [ChatService, ChatGateway],
})
export class ChatModule { }

