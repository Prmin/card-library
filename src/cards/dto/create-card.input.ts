// DTO รับข้อมูลสร้างการ์ดใหม่ + validation
import { IsInt, IsIn, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateCardInputDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsIn(['ATTACK', 'DEFENSE', 'SPELL', 'DUCK'])
  type: string;

  @IsInt()
  @Min(0)
  cost: number;

  @IsString()
  @IsOptional()
  @IsIn(['COMMON', 'RARE', 'EPIC', 'LEGENDARY'])
  rarity?: string;
}
