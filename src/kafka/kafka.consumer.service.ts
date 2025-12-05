// Kafka consumer helper สำหรับ subscribe topic และเรียก handler ที่กำหนด
import {
  Injectable,
  Logger,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Consumer, EachMessagePayload, Kafka } from 'kafkajs';

@Injectable()
export class KafkaConsumerService implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private kafka: Kafka;
  private consumer: Consumer | null = null;

  constructor(private readonly configService: ConfigService) {
    this.kafka = new Kafka({
      clientId: this.configService.get<string>('KAFKA_CLIENT_ID', 'card-app'),
      brokers:
        this.configService
          .get<string>('KAFKA_BROKERS', 'localhost:9092')
          .split(','),
    });
  }

  // สมัครฟัง topic และเรียก handler เมื่อมีข้อความใหม่
  async subscribe(
    topic: string,
    handler: (payload: EachMessagePayload) => Promise<void>,
  ): Promise<void> {
    if (!this.consumer) {
      this.consumer = this.kafka.consumer({
        groupId: this.configService.get<string>(
          'KAFKA_CONSUMER_GROUP_ID',
          'card-app-group',
        ),
      });

      await this.consumer.connect();
    }

    await this.consumer.subscribe({ topic, fromBeginning: false });

    await this.consumer.run({
      eachMessage: async (payload) => {
        await handler(payload);
      },
    });

    this.logger.log(`Subscribed to topic=${topic}`);
  }

  async onModuleDestroy() {
    if (this.consumer) {
      await this.consumer.disconnect();
      this.logger.log('Kafka consumer disconnected');
    }
  }
}
