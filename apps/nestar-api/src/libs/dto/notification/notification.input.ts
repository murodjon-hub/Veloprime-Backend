import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ObjectId } from 'mongoose';
import { NotificationGroup, NotificationType } from '../../enums/notification.enum';

@InputType()
export class NotificationInput {
	@Field(() => NotificationType)
	notificationType: NotificationType;

	@Field(() => NotificationGroup)
	notificationGroup: NotificationGroup;

	@Field(() => String)
	notificationTitle: string;

	@Field(() => String, { nullable: true })
	@IsOptional()
	@IsString()
	notificationDesc?: string;

	@Field(() => String)
	authorId: ObjectId;

	@Field(() => String)
	receiverId: ObjectId;

	@Field(() => String, { nullable: true })
	@IsOptional()
	productId?: ObjectId;

	@Field(() => String, { nullable: true })
	@IsOptional()
	articleId?: ObjectId;
}

@InputType()
export class NotificationsInquiry {
	@Field(() => Int, { defaultValue: 1 })
	@IsInt()
	@Min(1)
	page: number;

	@Field(() => Int, { defaultValue: 10 })
	@IsInt()
	@Min(1)
	limit: number;
}
