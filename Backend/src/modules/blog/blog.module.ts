import { Module } from '@nestjs/common';
import { BlogService } from './blog.service';
import { BlogController } from './blog.controller';
import { PrismaService } from '../../database/prisma.service';
import { CommonModule } from '../../common/common.module';

@Module({
    imports: [CommonModule],
    controllers: [BlogController],
    providers: [BlogService, PrismaService],
    exports: [BlogService],
})
export class BlogModule { }
