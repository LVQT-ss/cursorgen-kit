import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { Request, Response } from "express";

export interface ErrorResponse {
  success: false;
  data: null;
  message: string;
  errorCode?: string;
  errors?: any[];
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let errorCode = "INTERNAL_ERROR";
    let errors: any[] = [];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === "string") {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === "object" &&
        exceptionResponse !== null
      ) {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || responseObj.error || message;
        errorCode =
          responseObj.errorCode || this.getErrorCodeFromStatus(status);
        errors = responseObj.errors || [];
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      errorCode = "INTERNAL_ERROR";
    }

    const errorResponse: ErrorResponse = {
      success: false,
      data: null,
      message,
      errorCode,
    };

    if (errors.length > 0) {
      errorResponse.errors = errors;
    }

    // Log error for debugging
    console.error(
      `[${new Date().toISOString()}] ${request.method} ${request.url}`,
    );
    console.error(`Status: ${status}, Message: ${message}`);
    if (exception instanceof Error && exception.stack) {
      console.error(exception.stack);
    }

    response.status(status).json(errorResponse);
  }

  private getErrorCodeFromStatus(status: number): string {
    switch (status) {
      case 400:
        return "VALIDATION_ERROR";
      case 401:
        return "UNAUTHORIZED";
      case 403:
        return "FORBIDDEN";
      case 404:
        return "NOT_FOUND";
      case 409:
        return "CONFLICT";
      case 422:
        return "UNPROCESSABLE_ENTITY";
      default:
        return "INTERNAL_ERROR";
    }
  }
}
