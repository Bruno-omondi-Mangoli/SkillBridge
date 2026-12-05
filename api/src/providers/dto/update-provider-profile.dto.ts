
import { PartialType } from "@nestjs/mapped-types";
import { CreateProviderProfileDto } from "./create-provider-profile.dto.js";

export class UpdateProviderProfileDto extends PartialType(
  CreateProviderProfileDto,
) {}
