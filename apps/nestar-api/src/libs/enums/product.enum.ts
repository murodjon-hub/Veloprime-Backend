import { registerEnumType } from '@nestjs/graphql';

export enum ProductType {
  ROAD = 'ROAD',
  E_BIKE = 'E_BIKE',
}

export enum ProductStatus {
  ACTIVE = 'ACTIVE',
  SOLD = 'SOLD',
  HIDDEN = 'HIDDEN',
  DELETED = 'DELETED',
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

registerEnumType(ProductType, { name: 'ProductType' });
registerEnumType(ProductStatus, { name: 'ProductStatus' });
registerEnumType(ProductAgeCategory, { name: 'ProductAgeCategory' });
registerEnumType(ProductColor, { name: 'ProductColor' });
registerEnumType(ProductSize, { name: 'ProductSize' });