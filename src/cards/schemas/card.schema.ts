// Mongoose schema สำหรับ collection การ์ด
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CardDocument = HydratedDocument<Card>;

@Schema({ timestamps: true })
export class Card {
  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: ['ATTACK', 'DEFENSE', 'SPELL', 'DUCK'] })
  type: string;

  @Prop({ required: true, min: 0 })
  cost: number;

  @Prop({
    enum: ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'],
    default: 'COMMON',
  })
  rarity: string;
}

export const CardSchema = SchemaFactory.createForClass(Card);
