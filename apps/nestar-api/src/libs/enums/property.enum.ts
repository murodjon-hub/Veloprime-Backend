import { registerEnumType } from '@nestjs/graphql';

export enum BikeCategory {
	ROAD = 'ROAD',
	MTB = 'MTB',
	HYBRID = 'HYBRID',
	ELECTRIC = 'ELECTRIC',
	BMX = 'BMX',
	GRAVEL = 'GRAVEL',
}

export enum BikeCondition {
	NEW = 'NEW',
	USED = 'USED',
	REFURBISHED = 'REFURBISHED',
}

export enum BikeFrameMaterial {
	ALUMINUM = 'ALUMINUM',
	CARBON = 'CARBON',
	STEEL = 'STEEL',
	TITANIUM = 'TITANIUM',
}

export enum BikeBrakeType {
	DISC = 'DISC',
	RIM = 'RIM',
	HYDRAULIC = 'HYDRAULIC',
	MECHANICAL = 'MECHANICAL',
}

export enum BikeStatus {
	ACTIVE = 'ACTIVE',
	SOLD = 'SOLD',
	OUT_OF_STOCK = 'OUT_OF_STOCK',
	DELETED = 'DELETED',
}
registerEnumType(BikeCategory, { name: 'BikeCategory' });
registerEnumType(BikeCondition, { name: 'BikeCondition' });
registerEnumType(BikeFrameMaterial, { name: 'BikeFrameMaterial' });
registerEnumType(BikeBrakeType, { name: 'BikeBrakeType' });
registerEnumType(BikeStatus, { name: 'BikeStatus' });
