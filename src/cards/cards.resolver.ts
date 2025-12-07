// Resolver ฝั่ง GraphQL ทำหน้าที่แปลง Query/Mutation จาก schema
// แล้วโยนงานต่อให้ CardsService จัดการ
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import type {
  CardFilterInput,
  CreateCardInput,
  UpdateCardInput,
} from '../graphql';
import { CardsService } from './cards.service';
import { CardFilterInputDto } from './dto/card-filter.input';
import { CreateCardInputDto } from './dto/create-card.input';
import { UpdateCardInputDto } from './dto/update-card.input';

@Resolver('Card') // ผูก resolver ตัวนี้เข้ากับ type ชื่อ Card ใน schema.gql
export class CardsResolver {
  constructor(private readonly cardsService: CardsService) {}

  // Query: ดึงลิสต์การ์ดทั้งหมด (มี filter ให้ด้วย)
  @Query('cards') // match กับชื่อ field ใน schema.gql: type Query { cards(...) }
  async cards(
    @Args('filter', { nullable: true }) filter?: CardFilterInput,
  ): Promise<any[]> {
    // แปลงจาก type ที่ gen จาก schema (CardFilterInput)
    // มาเป็น DTO ฝั่ง backend ที่เราใส่ validation logic ไว้
    const dto: CardFilterInputDto = {
      name: filter?.name ?? undefined,
      type: filter?.type ?? undefined,
      rarity: filter?.rarity ?? undefined,
    };

    // ให้ service เป็นคนจัดการ query จริง ๆ (รวม mongo + redis)
    return this.cardsService.findAll(dto);
  }

  // Query: ดึงการ์ดใบเดียวด้วย id
  @Query('card') // match กับ field card(id: ID!): Card
  async card(@Args('id') id: string): Promise<any> {
    return this.cardsService.findOne(id);
  }

  // Mutation: สร้างการ์ดใหม่
  @Mutation('createCard')
  async createCard(
    @Args('input') input: CreateCardInput,
  ): Promise<any> {
    // map จาก input ของ GraphQL → DTO ที่เราใช้ validate
    const dto: CreateCardInputDto = {
      name: input.name,
      description: input.description ?? undefined,
      type: input.type,
      cost: input.cost,
      // ถ้าฝั่ง client ไม่ส่ง rarity มา จะ default เป็น COMMON
      rarity: input.rarity ?? 'COMMON',
    };

    // ให้ service จัดการสร้าง + ยิง Kafka + เคลียร์ cache
    return this.cardsService.create(dto);
  }

  // Mutation: แก้ไขการ์ดที่มีอยู่
  @Mutation('updateCard')
  async updateCard(
    @Args('id') id: string,
    @Args('input') input: UpdateCardInput,
  ): Promise<any> {
    // ใช้ DTO update ที่ทุก field เป็น optional
    // จะได้ส่งเฉพาะ field ที่อยากแก้
    const dto: UpdateCardInputDto = {
      name: input.name ?? undefined,
      description: input.description ?? undefined,
      type: input.type ?? undefined,
      cost: input.cost ?? undefined,
      rarity: input.rarity ?? undefined,
    };

    return this.cardsService.update(id, dto);
  }

  // Mutation: ลบการ์ดออกจากระบบ
  @Mutation('deleteCard')
  async deleteCard(@Args('id') id: string): Promise<boolean> {
    return this.cardsService.delete(id);
  }
}
