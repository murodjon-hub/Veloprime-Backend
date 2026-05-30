import { registerEnumType } from '@nestjs/graphql';

export enum ReviewGroup {
	PRODUCT = 'PRODUCT',
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
}

export enum ReviewStatus {
	ACTIVE = 'ACTIVE',
	DELETED = 'DELETED',
}

registerEnumType(ReviewGroup, { name: 'ReviewGroup' });
registerEnumType(ReviewStatus, { name: 'ReviewStatus' });
