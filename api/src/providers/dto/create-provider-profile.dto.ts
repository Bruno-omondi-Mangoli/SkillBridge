
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { ProviderSkillDto } from "./provider-skill.dto.js";

export class CreateProviderProfileDto {
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  bio: string;

  @IsString()
  @MinLength(2)
  @MaxLength(150)
  location: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  serviceAreas?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsUrl({}, { each: true })
  portfolioUrls?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ProviderSkillDto)
  skills?: ProviderSkillDto[];
}
