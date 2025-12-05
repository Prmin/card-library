// Service เริ่มต้น ใช้สำหรับตัวอย่าง endpoint /health เล็ก ๆ
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
