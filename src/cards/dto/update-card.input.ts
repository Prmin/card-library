// DTO สำหรับ "อัปเดตการ์ด"
// ใช้ PartialType จาก CreateCardInputDto
// ข้อดี:
// - เอาฟิลด์ทั้งหมดจาก CreateCardInputDto มาใช้ต่อ
// - แต่เปลี่ยนให้ทุกฟิลด์เป็น optional อัตโนมัติ
//   เช่น name จากเดิมที่ต้องส่ง -> กลายเป็นส่งหรือไม่ส่งก็ได้ เวลา update
import { PartialType } from '@nestjs/mapped-types';
import { CreateCardInputDto } from './create-card.input';

export class UpdateCardInputDto extends PartialType(CreateCardInputDto) {
     
}

