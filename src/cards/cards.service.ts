// Service หลักของฟีเจอร์การ์ด
// รวม logic: คุยกับ MongoDB, คุยกับ Redis (cache) และส่ง event เข้า Kafka
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Card, CardDocument } from './schemas/card.schema';
import { RedisService } from '../redis/redis.service';
import { KafkaProducerService } from '../kafka/kafka.producer.service';
import { CardFilterInputDto } from './dto/card-filter.input';
import { CreateCardInputDto } from './dto/create-card.input';
import { UpdateCardInputDto } from './dto/update-card.input';

@Injectable()
export class CardsService {
  constructor(
    @InjectModel(Card.name) private readonly cardModel: Model<CardDocument>,
    private readonly cache: RedisService,
    private readonly kafka: KafkaProducerService,
  ) {}

  // สร้าง key สำหรับ cache ลิสต์การ์ด
  // ใช้ JSON.stringify(filter) เพื่อให้ filter แต่ละชุดได้ key แยกกัน
  private getListCacheKey(filter: CardFilterInputDto) {
    return `cards:${JSON.stringify(filter ?? {})}`;
  }

  // ดึงลิสต์การ์ดทั้งหมด (มี filter)
  // flow:
  // 1) เช็ค cache ก่อน
  // 2) ถ้าไม่มี → query จาก Mongo
  // 3) เซฟลง cache แล้วค่อยคืนค่า
  async findAll(filter: CardFilterInputDto): Promise<Card[]> {
    const cacheKey = this.getListCacheKey(filter);

    // ลองดึงจาก Redis ก่อน เผื่อเคย cache ไว้
    const cached = await this.cache.get<Card[]>(cacheKey);
    if (cached) return cached;

    // ยังไม่มีใน cache → ประกอบ query สำหรับ Mongo
    const query: Record<string, unknown> = {};

    if (filter?.type) query.type = filter.type;
    if (filter?.rarity) query.rarity = filter.rarity;
    if (filter?.name) {
      // ใช้ regex หาแบบ case-insensitive
      query.name = new RegExp(filter.name, 'i');
    }

    const result = await this.cardModel.find(query as any).exec();

    // เก็บผลลัพธ์ไว้ใน Redis เผื่อโดนเรียกซ้ำ
    await this.cache.set(cacheKey, result);

    return result;
  }

  // ดึงการ์ดใบเดียวด้วย id
  // 1) เช็ค cache ก่อน (key: card:<id>)
  // 2) ถ้าไม่มีค่อยไป Mongo แล้วค่อยเก็บลง cache
  async findOne(id: string): Promise<Card | null> {
    const cacheKey = `card:${id}`;

    const cached = await this.cache.get<Card>(cacheKey);
    if (cached) return cached;

    const card = await this.cardModel.findById(id).exec();
    if (card) {
      await this.cache.set(cacheKey, card);
    }
    return card;
  }

  // สร้างการ์ดใหม่
  // เพิ่มใน Mongo → เคลียร์ cache ที่เกี่ยวข้อง → ส่ง event เข้า Kafka
  async create(input: CreateCardInputDto): Promise<Card> {
    const created = await new this.cardModel(input).save();

    // ลบ cache ที่เป็นลิสต์เก่าออกก่อน
    // ตรงนี้ใช้ reset ทั้งก้อน (ขึ้นกับว่า RedisService ทำอะไรไว้)
    await this.cache.reset(); // ถ้าเปลี่ยนชื่อ method เป็น flushAll ก็แก้มาเรียกอันนั้นแทน

    // ยิง event ไป Kafka เผื่อ service อื่นจะตามไปทำงานต่อ
    await this.kafka.send('card.created', {
      id: created._id.toString(),
    });

    return created;
  }

  // แก้ไขข้อมูลการ์ด
  // 1) อัปเดตใน Mongo
  // 2) เคลียร์ cache รายตัว + เคลียร์ลิสต์
  // 3) ส่ง event updated เข้า Kafka
  async update(id: string, input: UpdateCardInputDto): Promise<Card | null> {
    const updated = await this.cardModel
      .findByIdAndUpdate(id, input, { new: true }) // new: true = คืนค่าเป็นตัวที่อัปเดตแล้ว
      .exec();

    // ลบ cache ของการ์ดใบนี้ออก
    await this.cache.del(`card:${id}`);

    // ลบ cache ลิสต์ทั้งหมด (กันข้อมูลเก่า)
    await this.cache.reset();

    if (updated) {
      await this.kafka.send('card.updated', {
        id: updated._id.toString(),
      });
    }

    return updated;
  }

  // ลบการ์ดออกจากระบบ
  // 1) ลบจาก Mongo
  // 2) เคลียร์ cache รายตัว + เคลียร์ลิสต์
  // 3) ส่ง event deleted เข้า Kafka
  async delete(id: string): Promise<boolean> {
    const deleted = await this.cardModel.findByIdAndDelete(id).exec();

    // ลบ cache card:<id> เฉพาะใบที่ลบ
    await this.cache.del(`card:${id}`);

    // ลบ cache ลิสต์ให้หมด เผื่อหน้าลิสต์ยังเก็บของเก่าไว้
    await this.cache.reset();

    if (deleted) {
      await this.kafka.send('card.deleted', { id });
    }

    // แปลง doc หรือ null → boolean ให้ฝั่ง resolver ใช้ง่าย ๆ
    return !!deleted;
  }
}
