// Service ฝั่ง producer เอาไว้ยิง event ออกไปที่ Kafka broker
import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Kafka, Producer } from 'kafkajs';

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  // log สถานะ connect / disconnect + การส่ง message
  private readonly logger = new Logger(KafkaProducerService.name);
  // Kafka client หลัก
  private kafka: Kafka;
  // producer instance เอาไว้ใช้ส่ง message จริง ๆ
  private producer: Producer;

  constructor(private readonly configService: ConfigService) {
    // bootstrap Kafka client จากค่าที่ตั้งใน .env
    this.kafka = new Kafka({
      clientId: this.configService.get<string>('KAFKA_CLIENT_ID', 'card-app'),
      brokers: this.configService
        .get<string>('KAFKA_BROKERS', 'localhost:9092')
        .split(','), // รองรับหลาย broker
    });

    // เตรียม producer ไว้ แต่ยังไม่ connect ตอนนี้ (ไป connect ใน onModuleInit)
    this.producer = this.kafka.producer();
  }

  // Nest จะเรียกตอน module ถูกสร้างเสร็จ
  // ใช้ hook นี้ connect producer ให้พร้อมยิง message
  async onModuleInit() {
    await this.producer.connect();
    this.logger.log('Kafka producer connected');
  }

  // ฟังก์ชันกลางเอาไว้ส่ง event / message ไปยัง topic ใดก็ได้
  // payload จะถูกแปลงเป็น JSON string ก่อนส่ง
  async send<T>(topic: string, payload: T): Promise<void> {
    await this.producer.send({
      topic,
      messages: [
        {
          value: JSON.stringify(payload),
        },
      ],
    });

    this.logger.debug(`Sent message to topic=${topic}`);
  }

  // ปิดแอป / ปิด module → ปิด connection ของ producer ให้เรียบร้อย
  async onModuleDestroy() {
    await this.producer.disconnect();
    this.logger.log('Kafka producer disconnected');
  }
}
