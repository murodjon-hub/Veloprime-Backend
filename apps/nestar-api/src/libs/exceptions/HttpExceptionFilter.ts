import {
	ExceptionFilter,
	Catch,
	ArgumentsHost,
	HttpException,
	HttpStatus,
	Logger,
} from '@nestjs/common';
import { GqlArgumentsHost, GqlContextType } from '@nestjs/graphql';
import { GraphQLError } from 'graphql';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
	private readonly logger = new Logger(GlobalExceptionFilter.name);

	catch(exception: unknown, host: ArgumentsHost): void {
		const gqlHost = GqlArgumentsHost.create(host);

		// ── GraphQL context — throw as GraphQLError so Apollo formats it ──
		if (host.getType<GqlContextType>() === 'graphql') {
			let message = 'Internal server error';
			let code = 'INTERNAL_SERVER_ERROR';
			let status = HttpStatus.INTERNAL_SERVER_ERROR;

			if (exception instanceof HttpException) {
				status  = exception.getStatus();
				const res = exception.getResponse();
				message = typeof res === 'string' ? res : (res as any).message ?? message;
				code    = this.httpStatusToCode(status);
			} else if (exception instanceof Error) {
				message = exception.message;
			}

			this.logger.error(`[GraphQL] ${code}: ${message}`, (exception as any)?.stack);

			// Re-throw so NestJS/Apollo picks it up and formats the response
			throw new GraphQLError(message, {
				extensions: { code, statusCode: status },
			});
		}

		// ── REST context ────────────────────────────────────────────────
		const ctx  = host.switchToHttp();
		const res  = ctx.getResponse();
		const req  = ctx.getRequest();

		const status  = exception instanceof HttpException
			? exception.getStatus()
			: HttpStatus.INTERNAL_SERVER_ERROR;

		const message = exception instanceof HttpException
			? (() => {
				const r = exception.getResponse();
				return typeof r === 'string' ? r : (r as any).message ?? 'Error';
			})()
			: 'Internal server error';

		this.logger.error(`[REST] ${req.method} ${req.url} → ${status}: ${message}`);

		res.status(status).json({
			statusCode: status,
			message,
			timestamp: new Date().toISOString(),
			path: req.url,
		});
	}

	private httpStatusToCode(status: number): string {
		const map: Record<number, string> = {
			400: 'BAD_USER_INPUT',
			401: 'UNAUTHENTICATED',
			403: 'FORBIDDEN',
			404: 'NOT_FOUND',
			409: 'CONFLICT',
			422: 'UNPROCESSABLE_ENTITY',
			429: 'TOO_MANY_REQUESTS',
			500: 'INTERNAL_SERVER_ERROR',
		};
		return map[status] ?? 'INTERNAL_SERVER_ERROR';
	}
}
