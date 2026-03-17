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
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BlogService } from './blog.service';

@Controller('posts')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(
    @Body()
    createPostDto: {
      title: string;
      content: string;
      excerpt?: string;
      coverImage?: string;
      published?: boolean;
      category?: string;
      tags?: string[];
    },
    @Request() req,
  ) {
    return this.blogService.create(createPostDto, req.user.sub);
  }

  @Get()
  findPublished(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: string,
  ) {
    return this.blogService.findPublished({ page, limit, category });
  }

  @Get('admin/all')
  @UseGuards(AuthGuard('jwt'))
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: string,
  ) {
    return this.blogService.findAll({ page, limit, category });
  }

  @Get('categories')
  getCategories() {
    return this.blogService.getCategories();
  }

  @Get('slug/:slug')
  findBySlug(@Param('slug') slug: string) {
    return this.blogService.findBySlug(slug);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  findOne(@Param('id') id: string) {
    return this.blogService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id') id: string, @Body() updatePostDto: any) {
    return this.blogService.update(+id, updatePostDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id') id: string) {
    return this.blogService.remove(+id);
  }
}
