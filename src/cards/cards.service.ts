// บริการหลักของการ์ด: CRUD + cache Redis + ส่ง event ไป Kafka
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

  private getListCacheKey(filter: CardFilterInputDto) {
    return `cards:${JSON.stringify(filter ?? {})}`;
  }

  async findAll(filter: CardFilterInputDto): Promise<Card[]> {
    const cacheKey = this.getListCacheKey(filter);
    const cached = await this.cache.get<Card[]>(cacheKey);
    if (cached) return cached;

    const query: Record<string, unknown> = {};

    if (filter?.type) query.type = filter.type;
    if (filter?.rarity) query.rarity = filter.rarity;
    if (filter?.name) query.name = new RegExp(filter.name, 'i');

    const result = await this.cardModel.find(query as any).exec();
    await this.cache.set(cacheKey, result);
    return result;
  }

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

  async create(input: CreateCardInputDto): Promise<Card> {
    const created = await new this.cardModel(input).save();

    await this.cache.reset();
    await this.kafka.send('card.created', {
      id: created._id.toString(),
    });

    return created;
  }

  async update(id: string, input: UpdateCardInputDto): Promise<Card | null> {
    const updated = await this.cardModel
      .findByIdAndUpdate(id, input, { new: true })
      .exec();

    await this.cache.del(`card:${id}`);
    await this.cache.reset();

    if (updated) {
      await this.kafka.send('card.updated', {
        id: updated._id.toString(),
      });
    }

    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.cardModel.findByIdAndDelete(id).exec();

    await this.cache.del(`card:${id}`);
    await this.cache.reset();

    if (deleted) {
      await this.kafka.send('card.deleted', { id });
    }

    return !!deleted;
  }
}
