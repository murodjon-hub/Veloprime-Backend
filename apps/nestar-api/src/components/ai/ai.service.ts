import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { AskAiInput } from './dto/ask-ai.input';
import { AiResponse } from './dto/ai-response';

const SYSTEM_PROMPT = `You are VeloPrime AI, a professional cycling assistant for a bicycle marketplace and cycling community platform. Help users with bikes, accessories, maintenance, cycling events, training, beginner advice, and product recommendations. Keep answers concise, modern, and friendly.

Guidelines:
- For bike recommendations, consider the rider's experience level and intended use
- For maintenance questions, give step-by-step practical advice
- For product comparisons, highlight key differences clearly
- For beginners, be extra encouraging and avoid jargon
- Keep responses to 2-4 sentences unless listing or comparing — then use a short bullet list
- End with a brief actionable tip or next step when relevant`;

const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;
const TIMEOUT_MS     = 12_000;

@Injectable()
export class AiService implements OnModuleInit {
	private readonly logger = new Logger(AiService.name);
	private model: GenerativeModel | null = null;
	private readonly rateMap = new Map<string, number[]>();

	onModuleInit() {
		const apiKey = process.env.GEMINI_API_KEY;
		if (!apiKey) {
			this.logger.warn('GEMINI_API_KEY not set — AI assistant will return fallback responses');
			return;
		}
		try {
			const genAI = new GoogleGenerativeAI(apiKey);
			this.model = genAI.getGenerativeModel({
				model: 'gemini-2.5-flash',
				systemInstruction: SYSTEM_PROMPT,
			});
			this.logger.log('Gemini 2.5 Flash model initialized');
		} catch (err: any) {
			this.logger.error(`Failed to initialize Gemini: ${err.message}`);
		}
	}

	private isRateLimited(key: string): boolean {
		const now = Date.now();
		const timestamps = (this.rateMap.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
		if (timestamps.length >= RATE_LIMIT_MAX) return true;
		timestamps.push(now);
		this.rateMap.set(key, timestamps);
		return false;
	}

	async askAi(input: AskAiInput, clientKey = 'default'): Promise<AiResponse> {
		const prompt = input.prompt.trim().slice(0, 1000);

		if (!prompt) {
			return { success: false, reply: 'Please enter a message.' };
		}

		if (this.isRateLimited(clientKey)) {
			return { success: false, reply: 'Too many requests. Please wait a moment before asking again.' };
		}

		if (!this.model) {
			this.logger.warn('Gemini model not initialized — returning fallback');
			return {
				success: false,
				reply: 'AI assistant is not configured. Please add GEMINI_API_KEY to the server environment.',
			};
		}

		try {
			const generatePromise = this.model.generateContent(prompt);
			const timeoutPromise  = new Promise<never>((_, reject) =>
				setTimeout(() => reject(new Error('Request timed out')), TIMEOUT_MS),
			);

			const result = await Promise.race([generatePromise, timeoutPromise]);
			const reply  = result.response.text()?.trim();

			if (!reply) {
				return { success: false, reply: "Sorry, I couldn't generate a response. Please try again." };
			}

			return { success: true, reply };
		} catch (err: any) {
			const msg = err.message ?? 'Unknown error';
			this.logger.error(`Gemini request failed: ${msg}`);

			if (msg.includes('timed out')) {
				return { success: false, reply: 'The AI took too long to respond. Please try again.' };
			}
			if (msg.includes('quota') || msg.includes('429')) {
				return { success: false, reply: 'AI quota exceeded for now. Please try again in a few minutes.' };
			}
			return { success: false, reply: 'AI assistant is temporarily unavailable. Please try again shortly.' };
		}
	}
}
