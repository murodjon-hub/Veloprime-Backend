import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

@InputType()
export class AskAiInput {
	@IsNotEmpty()
	@IsString()
	@MaxLength(1000)
	@Field(() => String)
	prompt: string;
}
