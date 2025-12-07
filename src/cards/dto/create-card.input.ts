// DTO สำหรับรับข้อมูลตอน "สร้างการ์ดใหม่"
// ใช้ทั้งบอกรูปแบบข้อมูล และ validate ก่อนเซฟลง DB
import { IsInt, IsIn, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateCardInputDto {
  // ชื่อการ์ด
  // - ต้องเป็น string
  // - ห้ามว่างเปล่า
  @IsString()    // ต้องเป็น string
  @IsNotEmpty()  // ห้ามส่งเป็น "" หรือค่า falsy ที่ถือว่า "empty"
  name: string;

  // คำอธิบายการ์ด
  // - เป็น optional: ไม่กรอกก็ได้
  @IsString()
  @IsOptional()
  description?: string;

  // ประเภทการ์ด เช่น ATTACK / DEFENSE / SPELL / DUCK
  // - ต้องเป็น string
  // - ต้องอยู่ในชุดที่กำหนด
  @IsString()
  @IsIn(['ATTACK', 'DEFENSE', 'SPELL', 'DUCK']) // บังคับว่า type ต้องเป็น 1 ใน 4 ตัวนี้
  type: string;

  // ค่าราคา / cost ในเกม (เช่น ใช้มานาเท่าไหร่)
  // - ต้องเป็น int (จำนวนเต็ม)
  // - ต้องมีค่า >= 0
  @IsInt() // ต้องเป็นตัวเลขจำนวนเต็ม
  @Min(0)  // ห้ามติดลบ
  cost: number;

  // ความหายากของการ์ด (optional)
  // - ถ้าไม่ส่ง จะไม่มีค่า (undefined)
  // - ถ้าส่ง ต้องเป็นหนึ่งใน COMMON / RARE / EPIC / LEGENDARY
  @IsString()
  @IsOptional()
  @IsIn(['COMMON', 'RARE', 'EPIC', 'LEGENDARY'])
  rarity?: string;
}
