import { Category } from '@prisma/client';
import { IsEnum, IsNumber, IsOptional, IsString, Length } from 'class-validator';

export class CreateReportDto {
  @IsString()
  @Length(5, 100, { message: 'Title must be between 5 and 100 characters' })
  title: string;

  @IsString()
  @Length(10, 1000, { message: 'Description must be between 10 and 1000 characters' })
  description: string;

  @IsEnum(Category, { message: 'Category must be WATER, WASTE, FLOODING, ROADS or OTHER' })
  category: Category;

  @IsString()
  @Length(2, 200, { message: 'Location is required' })
  location: string;

  @IsOptional() @IsNumber() latitude?: number;
  @IsOptional() @IsNumber() longitude?: number;
  @IsOptional() @IsString() photoUrl?: string;
}