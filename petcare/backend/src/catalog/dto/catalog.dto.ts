import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export const SIZE_CATEGORIES = ['small', 'medium', 'large', 'giant'] as const;
export type SizeCategory = (typeof SIZE_CATEGORIES)[number];

export const PRODUCT_TYPES = ['vaccine', 'dewormer', 'flea_tick', 'medication'] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export class CreateBreedDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  speciesId!: number;

  @ApiProperty({ example: 'Golden Retriever' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @ApiPropertyOptional({ enum: SIZE_CATEGORIES, description: 'Só para cães' })
  @IsOptional()
  @IsIn(SIZE_CATEGORIES)
  sizeCategory?: SizeCategory | null;
}

// Produto não tem dose nem intervalo: isso é protocolo (com source_reference)
export class CreateCareProductDto {
  @ApiProperty({ enum: PRODUCT_TYPES })
  @IsIn(PRODUCT_TYPES)
  type!: ProductType;

  @ApiProperty({ example: 'Nome do produto, conforme a planilha de curadoria' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string | null;
}
