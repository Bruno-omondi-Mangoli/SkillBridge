
import {
  IsInt,
  Min,
} from "class-validator";

export class ProviderSkillDto {
  @IsInt()
  @Min(1)
  skillId: number;

  @IsInt()
  @Min(0)
  yearsExperience: number;
}
