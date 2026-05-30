import { Logger } from '@nestjs/common';
import {
	OnGatewayConnection,
	OnGatewayDisconnect,
	OnGatewayInit,
	SubscribeMessage,
	WebSocketGateway,
	WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'ws';
import * as WebSocket from 'ws';
import { AuthService } from '../components/auth/auth.service';
import { Member } from '../libs/dto/member/member';
import * as url from 'url';

interface MessagePayload {
	event: string;
	text: string;
	memberData: Member;
}

interface InfoPayload {
	event: string;
	totalClients: number;
	memberData: Member;
	action: string;
}

@WebSocketGateway({ transports: ['websocket'], secure: false })
export class SocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
	private logger: Logger = new Logger('SocketGateway');
	private summaryClient = 0;
	private clientsAuthMap = new Map<WebSocket, Member>();
	private messageList: MessagePayload[] = [];

	constructor(private readonly authService: AuthService) {}

	@WebSocketServer()
	server: Server;

	public afterInit(_server: Server) {
		this.logger.verbose(`WebSocket Server Initialized — total [${this.summaryClient}]`);
	}

	private async retreiveAuth(req: any): Promise<Member> {
		try {
			const parseUrl = url.parse(req.url, true);
			const { token } = parseUrl.query;
			return await this.authService.verifyToken(token as string);
		} catch {
			return null;
		}
	}

	public async handleConnection(client: WebSocket, req: any) {
		const authMember = await this.retreiveAuth(req);
		this.summaryClient++;
		this.clientsAuthMap.set(client, authMember);
		const clientNick = authMember?.memberNick ?? 'GUEST';

		this.logger.verbose(`Connection [${clientNick}] — total [${this.summaryClient}]`);

		const infoMsg: InfoPayload = {
			event: 'info',
			totalClients: this.summaryClient,
			memberData: authMember,
			action: 'joined',
		};
		this.emitMessage(infoMsg);
		client.send(JSON.stringify({ event: 'getMessages', list: this.messageList }));
	}

	public handleDisconnect(client: WebSocket) {
		const authMember = this.clientsAuthMap.get(client);
		this.summaryClient--;
		this.clientsAuthMap.delete(client);
		const clientNick = authMember?.memberNick ?? 'GUEST';

		this.logger.verbose(`Disconnection [${clientNick}] — total [${this.summaryClient}]`);

		const infoMsg: InfoPayload = {
			event: 'info',
			totalClients: this.summaryClient,
			memberData: authMember,
			action: 'left',
		};
		this.broadcastMessage(client, infoMsg);
	}

	@SubscribeMessage('message')
	public async handleMessage(client: WebSocket, payload: string): Promise<void> {
		const authMember = this.clientsAuthMap.get(client);
		const newMessage: MessagePayload = { event: 'message', text: payload, memberData: authMember };
		const clientNick = authMember?.memberNick ?? 'GUEST';

		this.logger.verbose(`NEW MESSAGE [${clientNick}]: ${payload}`);

		this.messageList.push(newMessage);
		if (this.messageList.length > 5) this.messageList.splice(0, this.messageList.length - 5);

		this.emitMessage(newMessage);
	}

	/** ── Notification delivery ───────────────────────────────────── **/

	public sendToUser(receiverId: string, event: string, payload: object): void {
		this.clientsAuthMap.forEach((member, client) => {
			if (
				member?._id?.toString() === receiverId.toString() &&
				client.readyState === WebSocket.OPEN
			) {
				client.send(JSON.stringify({ event, ...payload }));
			}
		});
	}

	public broadcastToAll(event: string, payload: object): void {
		this.emitMessage({ event, ...payload });
	}

	/** ── Private helpers ─────────────────────────────────────────── **/

	private broadcastMessage(sender: WebSocket, message: object) {
		this.server.clients.forEach((client) => {
			if (client !== sender && client.readyState === WebSocket.OPEN) {
				client.send(JSON.stringify(message));
			}
		});
	}

	private emitMessage(message: object) {
		this.server.clients.forEach((client) => {
			if (client.readyState === WebSocket.OPEN) {
				client.send(JSON.stringify(message));
			}
		});
	}
}
