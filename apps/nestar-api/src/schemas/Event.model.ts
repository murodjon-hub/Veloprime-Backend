import { Schema } from 'mongoose';
import { EventStatus } from '../libs/enums/event.enum';

const EventSchema = new Schema(
	{
		eventTitle: { type: String, required: true, trim: true },
		eventDesc: { type: String, required: true },
		eventStatus: { type: String, enum: Object.values(EventStatus), default: EventStatus.UPCOMING },
		eventImage: { type: String, required: true },
		fromLocation: { type: String, required: true },
		toLocation: { type: String, required: true },
		distance: { type: Number, required: true },
		eventDate: { type: Date, required: true },
		maxParticipants: { type: Number, default: 100 },
		currentParticipants: { type: Number, default: 0 },
		eventParticipants: [{ type: Schema.Types.ObjectId, ref: 'Member' }],
		rating: { type: Number, default: 0 },
		memberId: { type: Schema.Types.ObjectId, required: true, ref: 'Member' },
	},
	{ timestamps: true },
);

export default EventSchema;
