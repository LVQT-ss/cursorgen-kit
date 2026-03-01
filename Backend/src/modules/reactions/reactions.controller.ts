import {
    Controller,
    Post,
    Get,
    Patch,
    Delete,
    Param,
    Query,
    Body,
    UseGuards,
} from '@nestjs/common';
import { ReactionsService } from './reactions.service';
import { CreateCommentDto, UpdateCommentDto, AdminUpdateCommentDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';

@Controller('products/:productId')
export class ReactionsController {
    constructor(private readonly reactionsService: ReactionsService) { }

    // ============================================
    // LIKES
    // ============================================

    /**
     * Toggle like on product
     * POST /products/:productId/like
     */
    @Post('like')
    @UseGuards(JwtAuthGuard)
    async toggleLike(
        @Param('productId') productId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.reactionsService.toggleLike(userId, productId);
    }

    /**
     * Get like info (count + user status)
     * GET /products/:productId/likes
     */
    @Get('likes')
    @UseGuards(JwtAuthGuard)
    @Public()
    async getLikeInfo(
        @Param('productId') productId: string,
        @CurrentUser('id') userId?: string,
    ) {
        return this.reactionsService.getLikeInfo(productId, userId);
    }

    // ============================================
    // COMMENTS
    // ============================================

    /**
     * Create comment
     * POST /products/:productId/comments
     */
    @Post('comments')
    @UseGuards(JwtAuthGuard)
    async createComment(
        @Param('productId') productId: string,
        @CurrentUser('id') userId: string,
        @CurrentUser('role') userRole: string,
        @Body() dto: CreateCommentDto,
    ) {
        return this.reactionsService.createComment(userId, productId, dto, userRole);
    }

    /**
     * Get product comments (paginated)
     * GET /products/:productId/comments
     */
    @Get('comments')
    @UseGuards(JwtAuthGuard)
    @Public()
    async getComments(
        @Param('productId') productId: string,
        @Query('page') page = '1',
        @Query('limit') limit = '10',
        @Query('includeReplies') includeReplies = 'true',
    ) {
        return this.reactionsService.getProductComments(
            productId,
            parseInt(page),
            parseInt(limit),
            includeReplies === 'true',
        );
    }

    /**
     * Update own comment
     * PATCH /products/:productId/comments/:commentId
     */
    @Patch('comments/:commentId')
    @UseGuards(JwtAuthGuard)
    async updateComment(
        @Param('commentId') commentId: string,
        @CurrentUser('id') userId: string,
        @Body() dto: UpdateCommentDto,
    ) {
        return this.reactionsService.updateComment(userId, commentId, dto);
    }

    /**
     * Delete own comment
     * DELETE /products/:productId/comments/:commentId
     */
    @Delete('comments/:commentId')
    @UseGuards(JwtAuthGuard)
    async deleteComment(
        @Param('commentId') commentId: string,
        @CurrentUser('id') userId: string,
    ) {
        return this.reactionsService.deleteComment(userId, commentId);
    }
}

// ============================================
// ADMIN CONTROLLER
// ============================================

@Controller('admin/comments')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminCommentsController {
    constructor(private readonly reactionsService: ReactionsService) { }

    /**
     * Get all comments (admin)
     * GET /admin/comments
     */
    @Get()
    async getComments(
        @Query('page') page = '1',
        @Query('limit') limit = '20',
        @Query('isApproved') isApproved?: string,
    ) {
        const approved = isApproved === 'true' ? true : isApproved === 'false' ? false : undefined;
        return this.reactionsService.adminGetComments(
            parseInt(page),
            parseInt(limit),
            approved,
        );
    }

    /**
     * Approve/unapprove comment
     * PATCH /admin/comments/:id
     */
    @Patch(':id')
    async updateComment(
        @Param('id') id: string,
        @Body() dto: AdminUpdateCommentDto,
    ) {
        return this.reactionsService.adminUpdateComment(id, dto);
    }

    /**
     * Delete any comment
     * DELETE /admin/comments/:id
     */
    @Delete(':id')
    async deleteComment(@Param('id') id: string) {
        return this.reactionsService.adminDeleteComment(id);
    }
}

// ============================================
// USER LIKES CONTROLLER
// ============================================

@Controller('users/me/likes')
@UseGuards(JwtAuthGuard)
export class UserLikesController {
    constructor(private readonly reactionsService: ReactionsService) { }

    /**
     * Get current user's liked products
     * GET /users/me/likes
     */
    @Get()
    async getLikedProducts(
        @CurrentUser('id') userId: string,
        @Query('page') page = '1',
        @Query('limit') limit = '20',
    ) {
        return this.reactionsService.getUserLikedProducts(
            userId,
            parseInt(page),
            parseInt(limit),
        );
    }
}
