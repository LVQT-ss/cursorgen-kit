import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Patch,
  UseGuards,
} from "@nestjs/common";
import { WithdrawService } from "./withdraw.service";
import { CreateWithdrawDto } from "./dto/create-withdraw.dto";
import { WithdrawFilterDto } from "./dto/withdraw-filter.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserRole } from "@prisma/client";

@Controller("withdraw")
@UseGuards(JwtAuthGuard)
export class WithdrawController {
  constructor(private readonly withdrawService: WithdrawService) {}

  @Post()
  create(
    @CurrentUser("id") userId: string,
    @Body() createWithdrawDto: CreateWithdrawDto,
  ) {
    return this.withdrawService.createWithdrawRequest(
      userId,
      createWithdrawDto,
    );
  }

  @Get()
  getUserRequests(
    @CurrentUser("id") userId: string,
    @Query() filters: WithdrawFilterDto,
  ) {
    return this.withdrawService.getUserWithdrawRequests(userId, filters);
  }

  // Admin endpoints
  @Get("admin/all")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getAllRequests(@Query() filters: WithdrawFilterDto) {
    return this.withdrawService.getAllWithdrawRequests(filters);
  }

  @Post("admin/:id/approve")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  approveRequest(
    @Param("id") requestId: string,
    @CurrentUser("id") adminId: string,
    @Body("adminNote") adminNote?: string,
  ) {
    return this.withdrawService.approveWithdrawRequest(
      requestId,
      adminId,
      adminNote,
    );
  }

  @Post("admin/:id/reject")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  rejectRequest(
    @Param("id") requestId: string,
    @CurrentUser("id") adminId: string,
    @Body("adminNote") adminNote: string,
  ) {
    return this.withdrawService.rejectWithdrawRequest(
      requestId,
      adminId,
      adminNote,
    );
  }

  @Post("admin/:id/complete")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  completeRequest(
    @Param("id") requestId: string,
    @CurrentUser("id") adminId: string,
  ) {
    return this.withdrawService.completeWithdrawRequest(requestId, adminId);
  }

  @Get("admin/stats")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getStats() {
    return this.withdrawService.getWithdrawStats();
  }
}
