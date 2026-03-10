import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { OrdersService } from "./orders.service";
import { OrderDeliveryService } from "./order-delivery.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { OrderFilterDto } from "./dto/order-filter.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { LogActivity } from "../../common/decorators/activity-log.decorator";
import { ActivityLogInterceptor } from "../../common/interceptors/activity-log.interceptor";
import { UserRole } from "@prisma/client";

@ApiTags("orders")
@Controller("orders")
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly orderDeliveryService: OrderDeliveryService,
  ) {}

  @Post()
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Create new order" })
  @ApiResponse({ status: 201, description: "Order created" })
  create(
    @CurrentUser("id") userId: string,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.createOrder(userId, createOrderDto);
  }

  @Get()
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Get user orders" })
  @ApiResponse({ status: 200, description: "List of user orders" })
  findUserOrders(
    @CurrentUser("id") userId: string,
    @Query() filters: OrderFilterDto,
  ) {
    return this.ordersService.findUserOrders(userId, filters);
  }

  @Get(":orderNumber")
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Get order by number" })
  @ApiResponse({ status: 200, description: "Order details" })
  findOne(
    @Param("orderNumber") orderNumber: string,
    @CurrentUser("id") userId: string,
  ) {
    return this.ordersService.findOrderByNumber(orderNumber, userId);
  }

  // Admin endpoints
  @Get("admin/all")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  findAllOrders(@Query() filters: OrderFilterDto) {
    return this.ordersService.findAllOrders(filters);
  }

  @Get("admin/delivery/pending")
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  getPendingDeliveryOrders() {
    // This will return orders that can/cannot be delivered
    // Implementation will be added later
    return this.orderDeliveryService.deliverPendingOrders();
  }

  @Post("admin/delivery/trigger")
  @UseGuards(RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "UPDATE",
    resourceType: "ORDER",
    description: "Trigger delivery thủ công",
  })
  triggerDelivery() {
    return this.orderDeliveryService.deliverPendingOrders();
  }

  @Patch("admin/:id/status")
  @UseGuards(RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "UPDATE",
    resourceType: "ORDER",
    description: "Cập nhật trạng thái đơn hàng",
  })
  @ApiOperation({ summary: "Manually update order status" })
  updateStatus(
    @Param("id") id: string,
    @Body("status") status: any,
    @Body("adminNote") adminNote?: string,
  ) {
    return this.ordersService.updateOrderStatus(id, status, adminNote);
  }

  @Post("admin/:id/deliver")
  @UseGuards(RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "UPDATE",
    resourceType: "ORDER",
    description: "Manual deliver đơn hàng",
  })
  @ApiOperation({ summary: "Manually deliver single order" })
  @ApiResponse({ status: 200, description: "Order delivered" })
  async manualDeliver(@Param("id") id: string) {
    return this.orderDeliveryService.deliverSingleOrder(id);
  }
}
