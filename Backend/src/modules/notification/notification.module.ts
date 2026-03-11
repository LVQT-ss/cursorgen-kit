import { Module } from "@nestjs/common";
import { NotificationService } from "./notification.service";
import { NotificationListener } from "./notification.listener";
import { NotificationController } from "./notification.controller";
import { PrismaService } from "../../database/prisma.service";

@Module({
  controllers: [NotificationController],
  providers: [NotificationService, NotificationListener, PrismaService],
  exports: [NotificationService],
})
export class NotificationModule { }

