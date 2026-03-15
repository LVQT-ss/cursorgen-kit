import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { ChatService } from "./chat.service";
import { Inject, forwardRef, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../../database/prisma.service";

@WebSocketGateway({
  cors: {
    origin: (
      origin: string,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      const envOrigins = process.env.ALLOWED_ORIGINS?.split(",") || [];
      const allowed = [
        "http://localhost:3000",
        "https://dailyacc247.com",
        "https://www.dailyacc247.com",
        ...envOrigins,
      ];
      if (!origin || allowed.some((a) => a.trim() === origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);
  // Map socket.id → userId for auth tracking
  private authenticatedSockets = new Map<string, string>();

  constructor(
    @Inject(forwardRef(() => ChatService))
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  // Authenticate on connection using JWT token
  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace("Bearer ", "");

      if (!token) {
        this.logger.warn(`Socket ${client.id} rejected: no token`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      if (!payload?.sub) {
        client.disconnect();
        return;
      }

      // Store authenticated user ID
      this.authenticatedSockets.set(client.id, payload.sub);
      // Auto-join user's personal room for notifications
      client.join(`user:${payload.sub}`);
      this.logger.log(
        `Socket ${client.id} authenticated as user ${payload.sub}`,
      );
    } catch (error: any) {
      this.logger.warn(
        `Socket ${client.id} rejected: invalid token — ${error.message}`,
      );
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.authenticatedSockets.delete(client.id);
  }

  @SubscribeMessage("joinRoom")
  async handleJoinRoom(
    @MessageBody() roomId: string,
    @ConnectedSocket() client: Socket,
  ) {
    const userId = this.authenticatedSockets.get(client.id);
    if (!userId) {
      client.disconnect();
      return;
    }

    // Allow admin/staff to join the 'admin' notification room
    if (roomId === "admin") {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });
      if (user && ["ADMIN", "STAFF", "SUPER_ADMIN"].includes(user.role)) {
        client.join("admin");
        return { event: "joined", room: "admin" };
      }
      return { event: "error", message: "Access denied" };
    }

    // Verify user owns this conversation (or is admin/staff)
    const conversation = await this.prisma.chatConversation.findFirst({
      where: { id: roomId },
      select: { userId: true },
    });

    if (!conversation) {
      return { event: "error", message: "Conversation not found" };
    }

    // Check ownership: user must own the conversation OR be admin
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    const isAdmin =
      user && ["ADMIN", "STAFF", "SUPER_ADMIN"].includes(user.role);

    if (conversation.userId !== userId && !isAdmin) {
      this.logger.warn(
        `User ${userId} tried to join room ${roomId} (not owner)`,
      );
      return { event: "error", message: "Access denied" };
    }

    client.join(roomId);
    return { event: "joined", room: roomId };
  }

  @SubscribeMessage("leaveRoom")
  handleLeaveRoom(
    @MessageBody() roomId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(roomId);
    return { event: "left", room: roomId };
  }

  // Real-time message sending to a specific room
  sendMessageToRoom(roomId: string, message: any) {
    this.server.to(roomId).emit("chat:message", message);
  }

  // Notify admin room about conversation changes (new message, new conversation, etc.)
  notifyAdminConversationUpdate(data: {
    conversationId: string;
    type: string;
  }) {
    this.server.to("admin").emit("chat:conversationUpdate", data);
  }

  sendNotificationToUser(userId: string, payload: any) {
    this.server.to(`user:${userId}`).emit("notification:new", payload);
  }
}
