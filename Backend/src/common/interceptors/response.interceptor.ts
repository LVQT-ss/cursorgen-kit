import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

export interface Response<T> {
  success: boolean;
  data: T;
  message: string;
  meta?: any;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => {
        // If already formatted, return as is
        if (data && typeof data === "object" && "success" in data) {
          return data as Response<T>;
        }

        // Format response
        const response = {
          success: true,
          data: data,
          message: "Success",
        };

        // Add pagination meta if present
        if (data && typeof data === "object" && "meta" in data) {
          response["meta"] = (data as any).meta;
        }

        return response;
      }),
    );
  }
}
