import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AiResponse {
	@Field(() => Boolean)
	success: boolean;

	@Field(() => String)
	reply: string;
}
