import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

export class CreateRequestDto {
  @IsInt()
  @Min(1)
  listingId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  message!: string;

  @IsDateString()
  preferredDate!: string;
}