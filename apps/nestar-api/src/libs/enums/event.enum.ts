import { registerEnumType } from '@nestjs/graphql';

export enum EventStatus {
	UPCOMING = 'UPCOMING',
	ONGOING = 'ONGOING',
	COMPLETED = 'COMPLETED',
	CANCELLED = 'CANCELLED',
}

registerEnumType(EventStatus, { name: 'EventStatus' });
