
// โค้ด TypeScript ที่ generate/อิงตาม schema.graphql
// ใช้เป็น type สำหรับ resolver/service ฝั่ง NestJS
export type Maybe<T> = T | null;

export enum CardType {
  ATTACK = 'ATTACK',
  DEFENSE = 'DEFENSE',
  SPELL = 'SPELL',
  DUCK = 'DUCK',
}

export enum CardRarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
}

export interface Card {
  id: string;
  name: string;
  description?: Maybe<string>;
  type: CardType;
  cost: number;
  rarity: CardRarity;
}

export interface CardFilterInput {
  name?: Maybe<string>;
  type?: Maybe<CardType>;
  rarity?: Maybe<CardRarity>;
}

export interface CreateCardInput {
  name: string;
  description?: Maybe<string>;
  type: CardType;
  cost: number;
  rarity?: Maybe<CardRarity>;
}

export interface UpdateCardInput {
  name?: Maybe<string>;
  description?: Maybe<string>;
  type?: Maybe<CardType>;
  cost?: Maybe<number>;
  rarity?: Maybe<CardRarity>;
}
