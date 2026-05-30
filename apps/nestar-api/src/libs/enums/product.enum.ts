import { registerEnumType } from '@nestjs/graphql';

export enum ProductType {
	ROAD = 'ROAD',
	MOUNTAIN = 'MOUNTAIN',
	HYBRID = 'HYBRID',
	BMX = 'BMX',
	E_BIKE = 'E_BIKE',
	KIDS = 'KIDS',
	TOURING = 'TOURING',
	ACCESSORY = 'ACCESSORY',
}

export enum ProductStatus {
	ACTIVE = 'ACTIVE',
	SOLD = 'SOLD',
	HIDDEN = 'HIDDEN',
	DELETED = 'DELETED',
}

export enum ProductCondition {
	NEW = 'NEW',
	LIKE_NEW = 'LIKE_NEW',
	GOOD = 'GOOD',
	FAIR = 'FAIR',
}

export enum ProductAgeCategory {
	KIDS = 'KIDS',
	TEENAGER = 'TEENAGER',
	ADULT = 'ADULT',
}

export enum ProductColor {
	BLACK = 'BLACK',
	WHITE = 'WHITE',
	RED = 'RED',
	BLUE = 'BLUE',
	GREEN = 'GREEN',
	YELLOW = 'YELLOW',
	ORANGE = 'ORANGE',
	PURPLE = 'PURPLE',
	SILVER = 'SILVER',
	GRAY = 'GRAY',
	BROWN = 'BROWN',
	PINK = 'PINK',
	MULTICOLOR = 'MULTICOLOR',
}

export enum ProductSize {
	XS = 'XS',
	S = 'S',
	M = 'M',
	L = 'L',
	XL = 'XL',
	XXL = 'XXL',
}

export enum BrakeType {
	RIM = 'RIM',
	DISC_MECHANICAL = 'DISC_MECHANICAL',
	DISC_HYDRAULIC = 'DISC_HYDRAULIC',
	COASTER = 'COASTER',
}

export enum SuspensionType {
	NONE = 'NONE',
	FRONT = 'FRONT',
	FULL = 'FULL',
}

registerEnumType(ProductType, { name: 'ProductType' });
registerEnumType(ProductStatus, { name: 'ProductStatus' });
registerEnumType(ProductCondition, { name: 'ProductCondition' });
registerEnumType(ProductAgeCategory, { name: 'ProductAgeCategory' });
registerEnumType(ProductColor, { name: 'ProductColor' });
registerEnumType(ProductSize, { name: 'ProductSize' });
registerEnumType(BrakeType, { name: 'BrakeType' });
registerEnumType(SuspensionType, { name: 'SuspensionType' });
