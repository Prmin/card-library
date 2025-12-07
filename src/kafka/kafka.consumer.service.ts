// ตัวช่วยฝั่ง consumer สำหรับใช้ subscribe topic แล้วโยน message ไปให้ handler
import {
  Injectable,
  Logger,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Consumer, EachMessagePayload, Kafka } from 'kafkajs';

@Injectable()
export class KafkaConsumerService implements OnModuleDestroy {
  // logger เอาไว้ดูว่า consumer ทำงานยังไงบ้าง
  private readonly logger = new Logger(KafkaConsumerService.name);
  // instance หลักของ Kafka client
  private kafka: Kafka;
  // เก็บ consumer ไว้ครั้งเดียว ใช้ทั้งคลาส
  private consumer: Consumer | null = null;

  constructor(private readonly configService: ConfigService) {
    // สร้าง Kafka client จากค่าใน .env
    // - clientId เอาไว้ให้ broker รู้ว่า client ตัวไหน
    // - brokers คือ list ของ host:port ที่จะต่อเข้าไป
    this.kafka = new Kafka({
      clientId: this.configService.get<string>('KAFKA_CLIENT_ID', 'card-app'),
      brokers: this.configService
        .get<string>('KAFKA_BROKERS', 'localhost:9092')
        .split(','), // เผื่อมีหลาย broker ให้คั่นด้วย comma
    });
  }

  // ฟังก์ชันไว้สมัครฟัง topic
  // handler ด้านนอกจะเป็นคนกำหนดว่าได้ message แล้วจะทำอะไรต่อ
  async subscribe(
    topic: string,
    handler: (payload: EachMessagePayload) => Promise<void>,
  ): Promise<void> {
    // ถ้ายังไม่เคยสร้าง consumer มาก่อน ให้สร้าง + connect ตรงนี้
    if (!this.consumer) {
      this.consumer = this.kafka.consumer({
        // groupId เอาไว้จับ consumer หลายตัวให้เป็นกลุ่มเดียวกัน
        // จะได้แบ่งกันกิน message จาก topic เดียวกันได้
        groupId: this.configService.get<string>(
          'KAFKA_CONSUMER_GROUP_ID',
          'card-app-group',
        ),
      });

      await this.consumer.connect();
    }

    // สมัครฟัง topic ที่สนใจ
    // fromBeginning: false = ฟังเฉพาะของใหม่ หลังจาก subscribe แล้ว
    await this.consumer.subscribe({ topic, fromBeginning: false });

    // เริ่ม loop ฟัง message
    // ทุกครั้งที่มี message เข้า topic นี้ จะเรียก handler ที่เราส่งเข้ามา
    await this.consumer.run({
      eachMessage: async (payload) => {
        await handler(payload);
      },
    });

    this.logger.log(`Subscribed to topic=${topic}`);
  }

  // ตอนแอปปิดตัว / module ถูก destroy ให้ปิด consumer ให้เรียบร้อย
  async onModuleDestroy() {
    if (this.consumer) {
      await this.consumer.disconnect();
      this.logger.log('Kafka consumer disconnected');
    }
  }
}
