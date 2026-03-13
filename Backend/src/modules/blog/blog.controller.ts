import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { BlogService } from "./blog.service";
import { CreateBlogPostDto } from "./dto/create-blog-post.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserRole } from "@prisma/client";
import { Public } from "../../common/decorators/public.decorator";

@Controller("blog")
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Get("posts")
  @Public()
  findAllPosts(@Query() query) {
    return this.blogService.findAllPosts(query);
  }

  @Get("posts/:slug")
  @Public()
  findPostBySlug(@Param("slug") slug: string) {
    return this.blogService.findPostBySlug(slug);
  }

  @Get("categories")
  @Public()
  findAllCategories() {
    return this.blogService.findAllCategories();
  }

  // --- Admin ---

  @Get("admin/posts")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAllAdminPosts(@Query() query) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 20;
    return this.blogService.getAdminPosts(page, limit);
  }

  @Get("admin/posts/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAdminPostById(@Param("id") id: string) {
    return this.blogService.getAdminPostById(id);
  }

  @Post("admin/posts")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  createPost(@Req() req, @Body() dto: CreateBlogPostDto) {
    return this.blogService.createPost(req.user.id, dto);
  }

  @Put("admin/posts/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  updatePost(@Param("id") id: string, @Body() dto: any) {
    // Use UpdateDto
    return this.blogService.updatePost(id, dto);
  }

  @Delete("admin/posts/:id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  deletePost(@Param("id") id: string) {
    return this.blogService.deletePost(id);
  }
}
