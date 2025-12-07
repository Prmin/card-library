// DTO สำหรับรับค่าตัวกรองตอน Query การ์ดผ่าน GraphQL / REST
// เอาไว้บอก structure ของข้อมูล + ใส่ validation ให้ชัด ๆ
import { IsIn, IsOptional, IsString } from 'class-validator';

export class CardFilterInputDto {
  // ชื่อการ์ด (ใช้ค้นหาตามชื่อ)
  // - ต้องเป็น string
  // - เป็น optional: ไม่ส่งมาก็ได้
  @IsString()   // บังคับว่า value ถ้ามีต้องเป็น string
  @IsOptional() // ฟิลด์นี้ไม่จำเป็นต้องส่งมาก็ได้
  name?: string;

  // ประเภทการ์ด เช่น ATTACK / DEFENSE / SPELL / DUCK
  // - ต้องเป็น string
  // - ส่งหรือไม่ส่งก็ได้
  // - ถ้าส่ง ต้องเป็นหนึ่งในค่าที่กำหนดใน @IsIn(...)
  @IsString()
  @IsOptional()
  @IsIn(['ATTACK', 'DEFENSE', 'SPELL', 'DUCK']) // จำกัดค่าให้อยู่ในลิสต์นี้เท่านั้น
  type?: string;

  // ระดับความหายาก เช่น COMMON / RARE / EPIC / LEGENDARY
  // - เป็น optional
  // - ถ้าส่ง ต้องเป็นหนึ่งในค่าที่กำหนด
  @IsString()
  @IsOptional()
  @IsIn(['COMMON', 'RARE', 'EPIC', 'LEGENDARY'])
  rarity?: string;
}
