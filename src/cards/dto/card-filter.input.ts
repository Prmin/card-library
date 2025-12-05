// DTO สำหรับตัวกรองการค้นหาการ์ด พร้อม validation
import { IsIn, IsOptional, IsString } from 'class-validator';

export class CardFilterInputDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  @IsIn(['ATTACK', 'DEFENSE', 'SPELL', 'DUCK'])
  type?: string;

  @IsString()
  @IsOptional()
  @IsIn(['COMMON', 'RARE', 'EPIC', 'LEGENDARY'])
  rarity?: string;
}
