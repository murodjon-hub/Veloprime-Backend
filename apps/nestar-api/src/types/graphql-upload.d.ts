declare module 'graphql-upload' {
	import { RequestHandler } from 'express';
	import { GraphQLScalarType } from 'graphql';

	export const GraphQLUpload: GraphQLScalarType;

	export interface FileUpload {
		filename: string;
		mimetype: string;
		encoding: string;
		createReadStream: () => NodeJS.ReadableStream;
	}

	export function graphqlUploadExpress(options?: {
		maxFieldSize?: number;
		maxFileSize?: number;
		maxFiles?: number;
	}): RequestHandler;
}
