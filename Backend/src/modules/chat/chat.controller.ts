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
    createConversation(@Req() req, @Body() body: any) {
        return this.chatService.createConversation({
            userId: req.user.id,
            ...body
        });
    }

    @Get('conversations')
    getMyConversations(@Req() req) {
        // Customer view
        return this.chatService.getConversations(req.user.id, req.user.role || 'CUSTOMER');
    }

    @Get('admin/conversations')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
    getAllConversations(@Req() req) {
        // Admin view with permissions
        return this.chatService.getConversations(
            req.user.id,
            req.user.role,
            req.user.permissions || []
        );
    }

    @Get('conversations/:id/messages')
    async getMessages(@Param('id') id: string, @Req() req) {
        return this.chatService.getMessages(id, req.user.id, req.user.role);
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
    markAsRead(@Param('id') id: string, @Req() req) {
        return this.chatService.markAsRead(id, req.user.id, req.user.role);
    }

    // Assign conversation to staff
    @Patch('admin/conversations/:id/assign')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    assignConversation(
        @Param('id') id: string,
        @Body() body: { staffId: string }
    ) {
        return this.chatService.assignConversation(id, body.staffId);
    }

    // Resolve conversation (mark as resolved)
    @Patch('admin/conversations/:id/resolve')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
    resolveConversation(
        @Param('id') id: string,
        @Req() req
    ) {
        return this.chatService.resolveConversation(id, req.user.id);
    }

    // Reopen conversation
    @Patch('admin/conversations/:id/reopen')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
    reopenConversation(@Param('id') id: string) {
        return this.chatService.reopenConversation(id);
    }

    // Get quick reply templates
    @Get('admin/quick-replies')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
    getQuickReplies() {
        return this.chatService.getQuickReplies();
    }

    // Create quick reply template
    @Post('admin/quick-replies')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    createQuickReply(@Body() body: { title: string; content: string; category?: string }) {
        return this.chatService.createQuickReply(body);
    }

    // Get staff list for assignment
    @Get('admin/staff')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    getStaffList() {
        return this.chatService.getStaffList();
    }
}
