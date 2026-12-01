// create-store.dto.ts
import { IsNotEmpty, IsString, IsOptional, IsArray, IsBoolean, IsNumber, MaxLength } from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @IsNotEmpty()
  storeNumber: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  // Opcional: varios locales aún no tienen teléfono registrado.
  @IsString()
  @IsOptional()
  @MaxLength(40)
  phone?: string;

  @IsString()
  @IsOptional()
  @MaxLength(60)
  category?: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  floor?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  images?: string[];

  @IsArray()
  @IsOptional()
  videos?: string[];

  @IsOptional()
  schedule?: any;

  @IsBoolean()
  @IsOptional()
  isService?: boolean;

  @IsNumber()
  @IsOptional()
  ownerId?: number;
}