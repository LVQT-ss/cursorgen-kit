import { Module } from "@nestjs/common";
import { ReactionsService } from "./reactions.service";
import {
  ReactionsController,
  AdminCommentsController,
  UserLikesController,
} from "./reactions.controller";
import { PrismaModule } from "../../database/prisma.module";

@Module({
  imports: [PrismaModule],
  controllers: [
    ReactionsController,
    AdminCommentsController,
    UserLikesController,
  ],
  providers: [ReactionsService],
  exports: [ReactionsService],
})
export class ReactionsModule {}
