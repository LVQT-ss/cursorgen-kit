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
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from "@nestjs/swagger";
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserRole } from "@prisma/client";

@ApiTags("categories")
@Controller("categories")
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Create new category (Admin)" })
  @ApiResponse({ status: 201, description: "Category created" })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all categories" })
  @ApiQuery({
    name: "domainTypeId",
    required: false,
    description: "Filter by domain type ID",
  })
  @ApiQuery({
    name: "domainTypeCode",
    required: false,
    description: "Filter by domain type code (e.g. ACCOUNT, SERVICE, SKIN)",
  })
  @ApiResponse({ status: 200, description: "List of categories" })
  findAll(
    @Query("domainTypeId") domainTypeId?: string,
    @Query("domainTypeCode") domainTypeCode?: string,
  ) {
    return this.categoriesService.findAll(domainTypeId, domainTypeCode);
  }

  @Get("tree")
  @ApiOperation({ summary: "Get category tree structure" })
  @ApiQuery({
    name: "domainTypeId",
    required: false,
    description: "Filter by domain type ID",
  })
  @ApiQuery({
    name: "includeInactive",
    required: false,
    description: "Include inactive categories",
  })
  @ApiResponse({ status: 200, description: "Category tree" })
  findTree(
    @Query("domainTypeId") domainTypeId?: string,
    @Query("includeInactive") includeInactive?: string,
  ) {
    return this.categoriesService.findTree(
      domainTypeId,
      includeInactive === "true",
    );
  }

  @Get(":id")
  @ApiOperation({ summary: "Get category by ID" })
  @ApiResponse({ status: 200, description: "Category details" })
  @ApiResponse({ status: 404, description: "Category not found" })
  findOne(@Param("id") id: string) {
    return this.categoriesService.findOne(id);
  }

  @Get("slug/:slug")
  @ApiOperation({ summary: "Get category by slug" })
  @ApiResponse({ status: 200, description: "Category details" })
  findBySlug(@Param("slug") slug: string) {
    return this.categoriesService.findBySlug(slug);
  }

  @Patch("reorder")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Reorder categories (Admin)" })
  @ApiResponse({ status: 200, description: "Categories reordered" })
  reorder(@Body() items: { id: string; sortOrder: number }[]) {
    return this.categoriesService.reorder(items);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Update category (Admin)" })
  @ApiResponse({ status: 200, description: "Category updated" })
  update(
    @Param("id") id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(id, updateCategoryDto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Delete category (Admin)" })
  @ApiResponse({ status: 200, description: "Category deleted" })
  remove(@Param("id") id: string) {
    return this.categoriesService.remove(id);
  }
}
