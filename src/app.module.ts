// โมดูลหลักของแอป รวบทุกอย่างเข้าด้วยกันทั้ง Config, Mongo, GraphQL, Kafka, Redis, และฟีเจอร์การ์ด
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { MongooseModule } from '@nestjs/mongoose';
import { CardsModule } from './cards/cards.module';
import { KafkaModule } from './kafka/kafka.module';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    // โหลดค่า .env เข้าระบบ แล้วทำให้ ConfigService ใช้ได้ทุกที่ในโปรเจกต์
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // ต่อ MongoDB แบบ async เอาค่า connection string จาก env
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // เช่น mongodb://user:pass@host:port
        uri: config.get<string>('MONGO_URI'),
        // ถ้าไม่เซ็ต db name ก็ใช้ card_library เป็นค่า default
        dbName: config.get<string>('MONGO_DB_NAME', 'card_library'),
      }),
    }),

    // ตั้งค่าฝั่ง GraphQL แบบ schema-first
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      // ให้ Nest ไปหาไฟล์ *.graphql ที่เราเขียน schema ไว้
      typePaths: ['./**/*.graphql'],
      // ปิด playground ตัวเก่า แล้วใช้ landing page ตัวใหม่แทน
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault({ embed: true })],
      // เปิด introspection ไว้ เวลาใช้เครื่องมือ dev ต่าง ๆ จะได้ inspect schema ได้
      introspection: true,
    }),

    // โมดูล infra ที่เราเตรียมไว้ใช้ทั้งแอป
    KafkaModule,
    RedisModule,

    // ฟีเจอร์การ์ดหลักของโปรเจกต์นี้
    CardsModule,
  ],
})
export class AppModule {}
