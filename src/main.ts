// main.ts – จุดเริ่มรันแอป NestJS
// สร้าง app, เซ็ต pipeline สำหรับ validate, แล้วเปิดให้ยิง request เข้ามาได้
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  // สร้าง Nest app จาก AppModule ที่เรารวมทุกอย่างไว้
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // เปิด ValidationPipe ระดับ global
  // - whitelist: true  → ตัด field แปลก ๆ ที่ไม่ได้อยู่ใน DTO ทิ้งให้เอง
  // - forbidNonWhitelisted: true → ถ้ามี field แปลกติดมาด้วย ให้โยน error เลย
  // - transform: true → แปลง type จาก string เป็น number/boolean ตามที่ DTO กำหนด
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // เลือก port จาก env ถ้าไม่เซ็ตไว้ก็ใช้ 3000
  const port = config.get<number>('APP_PORT', 3000);

  await app.listen(port);
  console.log(`🚀 App running on http://localhost:${port}/graphql`);
}

bootstrap();
