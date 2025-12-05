// รวม schema + resolver + service ของฟีเจอร์การ์ด
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CardsService } from './cards.service';
import { CardsResolver } from './cards.resolver';
import { Card, CardSchema } from './schemas/card.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Card.name, schema: CardSchema }]),
  ],
  providers: [CardsService, CardsResolver],
})
export class CardsModule {}
