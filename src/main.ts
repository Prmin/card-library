// จุดบูตแอป: สร้าง Nest app, ตั้ง ValidationPipe, อ่านพอร์ตจาก env แล้วเริ่มฟัง
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = config.get<number>('APP_PORT', 3000);
  await app.listen(port);
  console.log(`🚀 App running on http://localhost:${port}/graphql`);
}
bootstrap();
