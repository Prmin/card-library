// ไฟล์ type ที่อิงจาก schema.graphql
// เอาไว้ใช้เป็น type กลางสำหรับ resolver / service จะได้ไม่ต้องเดาโครงสร้างเอง
export type Maybe<T> = T | null;

// ประเภทของการ์ดในเกม แยกตามหน้าที่
export enum CardType {
  ATTACK = 'ATTACK',
  DEFENSE = 'DEFENSE',
  SPELL = 'SPELL',
  DUCK = 'DUCK',
}

// ระดับความหายากของการ์ด
export enum CardRarity {
  COMMON = 'COMMON',
  RARE = 'RARE',
  EPIC = 'EPIC',
  LEGENDARY = 'LEGENDARY',
}

// ตัวแทนของ Card หนึ่งใบตาม schema GraphQL
// ใช้ร่วมกันได้ทั้งฝั่ง resolver/service และเวลา map ผลลัพธ์กลับไปให้ client
export interface Card {
  id: string;
  name: string;
  description?: Maybe<string>;
  type: CardType;
  cost: number;
  rarity: CardRarity;
}

// shape ของตัวกรองที่ใช้ตอน query cards
// ทุก field เป็น optional เพราะเราอาจจะกรองแค่บางอย่าง
export interface CardFilterInput {
  name?: Maybe<string>;
  type?: Maybe<CardType>;
  rarity?: Maybe<CardRarity>;
}

// input สำหรับสร้างการ์ดใหม่
// ฝั่ง GraphQL จะส่งข้อมูลแบบนี้เข้ามาใน mutation createCard
export interface CreateCardInput {
  name: string;
  description?: Maybe<string>;
  type: CardType;
  cost: number;
  rarity?: Maybe<CardRarity>;
}

// input สำหรับอัปเดตการ์ด
// ทุก field เป็น optional เพราะเวลาแก้ไขอาจจะส่งมาเฉพาะบางช่อง
export interface UpdateCardInput {
  name?: Maybe<string>;
  description?: Maybe<string>;
  type?: Maybe<CardType>;
  cost?: Maybe<number>;
  rarity?: Maybe<CardRarity>;
}
