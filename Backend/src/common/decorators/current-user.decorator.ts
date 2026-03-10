import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { User } from "@prisma/client";

export const CurrentUser = createParamDecorator(
  (
    data: keyof User,
    ctx: ExecutionContext,
  ): User | User[keyof User] | undefined => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as User | undefined;

    // Handle case when user is not authenticated (public endpoints)
    if (!user) {
      return undefined;
    }

    return data ? user[data] : user;
  },
);
