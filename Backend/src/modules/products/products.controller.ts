import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { ProductsService } from "./products.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CreateProductWithPlansDto } from "./dto/create-product-with-plans.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { ImportAccountsDto } from "./dto/import-accounts.dto";
import { ProductFilterDto } from "./dto/product-filter.dto";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { LogActivity } from "../../common/decorators/activity-log.decorator";
import { ActivityLogInterceptor } from "../../common/interceptors/activity-log.interceptor";
import { UserRole } from "@prisma/client";

@ApiTags("products")
@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "CREATE",
    resourceType: "PRODUCT",
    description: "Tạo sản phẩm mới",
  })
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Create new product (Admin)" })
  @ApiResponse({ status: 201, description: "Product created" })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Post("with-plans")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "CREATE",
    resourceType: "PRODUCT",
    description: "Tạo sản phẩm với plans",
  })
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Create product with plans (Admin)" })
  @ApiResponse({ status: 201, description: "Product with plans created" })
  createWithPlans(@Body() dto: CreateProductWithPlansDto) {
    return this.productsService.createProductWithPlans(dto);
  }

  @Get()
  @ApiOperation({ summary: "Get products with filters" })
  @ApiQuery({ type: ProductFilterDto })
  @ApiResponse({ status: 200, description: "List of products" })
  findAll(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters);
  }

  @Get("admin/all")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Get all products (Admin)" })
  @ApiResponse({ status: 200, description: "List of all products" })
  findAllAdmin(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters, true);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get product by ID" })
  @ApiResponse({ status: 200, description: "Product details" })
  findOne(@Param("id") id: string) {
    return this.productsService.findOne(id);
  }

  @Get("slug/:slug")
  @ApiOperation({ summary: "Get product by slug" })
  @ApiResponse({ status: 200, description: "Product details" })
  findBySlug(@Param("slug") slug: string) {
    return this.productsService.findBySlug(slug);
  }

  @Get(":id/plans")
  @ApiOperation({ summary: "Get product plans" })
  @ApiResponse({ status: 200, description: "Product plans" })
  getProductPlans(@Param("id") id: string) {
    return this.productsService.getProductPlans(id);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "UPDATE",
    resourceType: "PRODUCT",
    description: "Cập nhật sản phẩm",
  })
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Update product (Admin)" })
  @ApiResponse({ status: 200, description: "Product updated" })
  update(@Param("id") id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Post(":id/import-accounts")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "CREATE",
    resourceType: "PRODUCT",
    description: "Import tài khoản",
  })
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Import accounts to product (Admin)" })
  @ApiResponse({ status: 200, description: "Accounts imported" })
  importAccounts(@Param("id") id: string, @Body() dto: ImportAccountsDto) {
    return this.productsService.importAccounts(id, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(ActivityLogInterceptor)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @LogActivity({
    action: "DELETE",
    resourceType: "PRODUCT",
    description: "Xóa sản phẩm",
  })
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Delete product (Admin)" })
  @ApiResponse({ status: 200, description: "Product deleted" })
  remove(@Param("id") id: string) {
    return this.productsService.remove(id);
  }

  // ============================================
  // INVENTORY MANAGEMENT
  // ============================================

  @Get("admin/inventory-stats")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.STAFF)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Get inventory statistics (Admin)" })
  @ApiResponse({ status: 200, description: "Inventory stats returned" })
  getInventoryStats() {
    return this.productsService.getInventoryStats();
  }

  @Get("admin/low-stock")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.STAFF)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Get low stock products (Admin)" })
  @ApiResponse({ status: 200, description: "Low stock products returned" })
  getLowStockProducts(@Query("threshold") threshold?: string) {
    return this.productsService.getLowStockProducts(
      threshold ? parseInt(threshold) : 5,
    );
  }

  @Get(":id/accounts")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.STAFF)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({
    summary: "Get product accounts with decrypted credentials (Admin)",
  })
  @ApiResponse({ status: 200, description: "Product accounts returned" })
  getProductAccounts(
    @Param("id") id: string,
    @Query("status") status?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("search") search?: string,
  ) {
    return this.productsService.getProductAccounts(
      id,
      status,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 50,
      search,
    );
  }
}
