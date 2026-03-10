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
import { CreateRefundReportDto } from "./dto/create-refund-report.dto";
import { RefundFilterDto } from "./dto/refund-filter.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@Controller("refund-reports")
@UseGuards(JwtAuthGuard)
export class RefundReportsController {
  constructor(private readonly service: RefundReportsService) {}

  @Post()
  create(
    @CurrentUser("id") userId: string,
    @Body() dto: CreateRefundReportDto,
  ) {
    return this.service.create(userId, dto);
  }

  @Get()
  getUserReports(
    @CurrentUser("id") userId: string,
    @Query() filters: RefundFilterDto,
  ) {
    return this.service.getUserReports(userId, filters);
  }

  @Get(":id")
  getById(@Param("id") id: string, @CurrentUser("id") userId: string) {
    return this.service.getById(id, userId);
  }
}
