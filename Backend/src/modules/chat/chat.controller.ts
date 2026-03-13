import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { ChatService } from "./chat.service";
import { CreateMessageDto } from "./dto/create-message.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserRole } from "@prisma/client";

@Controller("chat")
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  // Single-thread: get or create the user's single conversation
  @Get("my-conversation")
  getMyConversation(@Req() req) {
    return this.chatService.getOrCreateConversation(req.user.id);
  }

  // Legacy endpoint — now just delegates to getOrCreateConversation
  @Post("conversations")
  createConversation(@Req() req) {
    return this.chatService.getOrCreateConversation(req.user.id);
  }

  @Get("conversations")
  getMyConversations(@Req() req) {
    return this.chatService.getConversations(
      req.user.id,
      req.user.role || "CUSTOMER",
    );
  }

  @Get("admin/conversations")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
  getAllConversations(@Req() req) {
    return this.chatService.getConversations(
      req.user.id,
      req.user.role,
      req.user.permissions || [],
    );
  }

  @Get("conversations/:id/messages")
  async getMessages(
    @Param("id") id: string,
    @Req() req,
    @Query("cursor") cursor?: string,
    @Query("take") take?: string,
  ) {
    return this.chatService.getMessages(id, req.user.id, req.user.role, {
      cursor,
      take: take ? parseInt(take, 10) : undefined,
    });
  }

  @Post("messages")
  sendMessage(@Req() req, @Body() dto: CreateMessageDto) {
    return this.chatService.sendMessage(req.user.id, dto);
  }

  // Handle action button clicks from chat
  @Post("action")
  handleAction(
    @Req() req,
    @Body()
    body: {
      conversationId: string;
      action: string;
      data?: any;
      messageId?: string;
    },
  ) {
    return this.chatService.handleChatAction(
      req.user.id,
      body.conversationId,
      body.action,
      body.data,
      body.messageId,
    );
  }

  // Admin reply to customer
  @Post("admin/reply")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
  adminReply(
    @Req() req,
    @Body() dto: { conversationId: string; content: string },
  ) {
    return this.chatService.adminReply(
      req.user.id,
      dto.conversationId,
      dto.content,
    );
  }

  // Close conversation
  @Patch("conversations/:id/close")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
  closeConversation(@Param("id") id: string) {
    return this.chatService.closeConversation(id);
  }

  // Mark as read
  @Patch("conversations/:id/read")
  markAsRead(@Param("id") id: string, @Req() req) {
    return this.chatService.markAsRead(id, req.user.id, req.user.role);
  }

  // Assign conversation to staff
  @Patch("admin/conversations/:id/assign")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  assignConversation(
    @Param("id") id: string,
    @Body() body: { staffId: string },
  ) {
    return this.chatService.assignConversation(id, body.staffId);
  }

  // Resolve conversation
  @Patch("admin/conversations/:id/resolve")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
  resolveConversation(@Param("id") id: string, @Req() req) {
    return this.chatService.resolveConversation(id, req.user.id);
  }

  // Reopen conversation
  @Patch("admin/conversations/:id/reopen")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
  reopenConversation(@Param("id") id: string) {
    return this.chatService.reopenConversation(id);
  }

  // Unassign conversation (hand back to AI)
  @Patch("admin/conversations/:id/unassign")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
  unassignConversation(@Param("id") id: string) {
    return this.chatService.unassignConversation(id);
  }

  // Quick reply templates
  @Get("admin/quick-replies")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF, UserRole.SUPER_ADMIN)
  getQuickReplies() {
    return this.chatService.getQuickReplies();
  }

  @Post("admin/quick-replies")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  createQuickReply(
    @Body() body: { title: string; content: string; category?: string },
  ) {
    return this.chatService.createQuickReply(body);
  }

  // Staff list
  @Get("admin/staff")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getStaffList() {
    return this.chatService.getStaffList();
  }
}
