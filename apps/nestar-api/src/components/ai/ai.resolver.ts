import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { AiService } from './ai.service';
import { AskAiInput } from './dto/ask-ai.input';
import { AiResponse } from './dto/ai-response';

@Resolver()
export class AiResolver {
	constructor(private readonly aiService: AiService) {}

	@Mutation(() => AiResponse)
	public async askAi(
		@Args('input') input: AskAiInput,
		@Context() ctx: any,
	): Promise<AiResponse> {
		const ip = ctx?.req?.ip ?? ctx?.req?.socket?.remoteAddress ?? 'unknown';
		console.log(`Mutation: askAi [ip=${ip}]`);
		return await this.aiService.askAi(input, ip);
	}
}
