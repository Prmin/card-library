// DTO สำหรับอัปเดตการ์ด ใช้ PartialType จาก create DTO
import { PartialType } from '@nestjs/mapped-types';
import { CreateCardInputDto } from './create-card.input';

export class UpdateCardInputDto extends PartialType(CreateCardInputDto) {}
