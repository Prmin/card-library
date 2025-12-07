import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CardsService } from './cards.service';
import { CardsResolver } from './cards.resolver';
import { Card, CardSchema } from './schemas/card.schema';

@Module({
  imports: [
    // ผูก Mongoose model ชื่อ Card เข้ากับ schema ของเรา
    // เวลา InjectModel(Card.name) ด้านใน service จะได้ตัว model ตัวนี้
    MongooseModule.forFeature([{ name: Card.name, schema: CardSchema }]),
  ],
  // provider ฝั่ง business logic (service) + layer ที่คุยกับ GraphQL (resolver)
  providers: [CardsService, CardsResolver],
})
export class CardsModule {}
