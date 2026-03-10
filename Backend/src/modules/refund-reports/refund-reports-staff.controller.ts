import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import { RefundReportsService } from "./refund-reports.service";
import { ApproveRefundDto } from "./dto/approve-refund.dto";
import { RejectRefundDto } from "./dto/reject-refund.dto";
import { RefundFilterDto } from "./dto/refund-filter.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { UserRole } from "@prisma/client";

@Controller("staff/refund-reports")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STAFF, UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class RefundReportsStaffController {
  constructor(private readonly service: RefundReportsService) {}

  @Get()
  getStaffReports(@Query() filters: RefundFilterDto) {
    return this.service.getStaffReports(filters);
  }

  @Post(":id/approve")
  approve(
    @Param("id") id: string,
    @CurrentUser("id") staffId: string,
    @Body() dto: ApproveRefundDto,
  ) {
    return this.service.approve(id, staffId, dto);
  }

  @Post(":id/reject")
  reject(
    @Param("id") id: string,
    @CurrentUser("id") staffId: string,
    @Body() dto: RejectRefundDto,
  ) {
    return this.service.reject(id, staffId, dto);
  }
}
