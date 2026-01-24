import { Controller, Get, Post, Body, Param, Patch, Query, UseGuards, Req } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
    constructor(private readonly notificationService: NotificationService) { }

    @Get()
    findAll(@Req() req, @Query('page') page: string) {
        return this.notificationService.findAll(req.user.id, +page || 1);
    }

    @Get('unread-count')
    async getUnreadCount(@Req() req) {
        const count = await this.notificationService.countUnread(req.user.id);
        return { count };
    }

    @Patch('read-all')
    markAllAsRead(@Req() req) {
        return this.notificationService.markAllAsRead(req.user.id);
    }

    @Patch(':id/read')
    markAsRead(@Req() req, @Param('id') id: string) {
        return this.notificationService.markAsRead(id, req.user.id);
    }
}
