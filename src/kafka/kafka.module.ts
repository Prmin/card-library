// mark เป็น @Global() เพื่อให้ import ครั้งเดียวใช้ได้ทั้งแอป
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { KafkaProducerService } from './kafka.producer.service';
import { KafkaConsumerService } from './kafka.consumer.service';

@Global()
@Module({
  // ดึง ConfigModule มาใช้เพื่ออ่านค่า env ใน service ทั้งสองตัว
  imports: [ConfigModule],
  // provider หลักของฝั่ง Kafka
  providers: [KafkaProducerService, KafkaConsumerService],
  // export ออกไปให้ module อื่น inject ใช้งานได้
  exports: [KafkaProducerService, KafkaConsumerService],
})
export class KafkaModule {}
