import { Controller, Get, Post, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
    constructor(private readonly chatService: ChatService) { }

    @Post('conversations')
    createConversation(@Req() req) {
        return this.chatService.createConversation(req.user.id);
    }

    @Get('conversations')
    getMyConversations(@Req() req) {
        return this.chatService.getConversations(req.user.id);
    }

    @Get('admin/conversations')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    getAllConversations() {
        return this.chatService.getConversations();
    }

    @Get('conversations/:id/messages')
    getMessages(@Param('id') id: string) {
        return this.chatService.getMessages(id);
    }

    @Post('messages')
    sendMessage(@Req() req, @Body() dto: CreateMessageDto) {
        return this.chatService.sendMessage(req.user.id, dto);
    }

    // Admin reply to customer
    @Post('admin/reply')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
    adminReply(@Req() req, @Body() dto: { conversationId: string; content: string }) {
        return this.chatService.adminReply(req.user.id, dto.conversationId, dto.content);
    }

    // Close conversation
    @Patch('conversations/:id/close')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
    closeConversation(@Param('id') id: string) {
        return this.chatService.closeConversation(id);
    }

    // Mark as read
    @Patch('conversations/:id/read')
    markAsRead(@Param('id') id: string) {
        return this.chatService.markAsRead(id);
    }
}
