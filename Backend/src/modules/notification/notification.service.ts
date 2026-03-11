import { Injectable, Logger } from "@nestjs/common";
import { ModuleRef } from "@nestjs/core";
import { PrismaService } from "../../database/prisma.service";
import { ChatGateway } from "../chat/chat.gateway";
import { CreateNotificationDto } from "./dto/create-notification.dto";

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly moduleRef: ModuleRef,
  ) { }

  async create(userId: string, dto: CreateNotificationDto) {
    // 1. Save to DB
    const notification = await this.prisma.notification.create({
      data: {
        userId,
        titleVi: dto.titleVi,
        titleEn: dto.titleEn,
        messageVi: dto.messageVi,
        messageEn: dto.messageEn,
        type: dto.type,
        data: dto.data || {},
        isRead: false,
      },
    });

    // 2. Get unread count
    const unreadCount = await this.countUnread(userId);

    // 3. Emit Socket Event (Real-time) via lazily resolved ChatGateway
    try {
      const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
      chatGateway.sendNotificationToUser(userId, {
        notification,
        unreadCount,
      });
    } catch (err) {
      this.logger.warn(`Could not send realtime notification: ${err.message}`);
    }

    return notification;
  }

  async findAll(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [notifications, total] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where: { userId } }),
    ]);

    return {
      data: notifications,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true, readAt: new Date() },
    });

    // update badge?
    return notification;
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async countUnread(userId: string) {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }
}
