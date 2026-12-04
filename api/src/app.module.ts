
import { Module } from "@nestjs/common";
import { CategoriesModule } from "./categories/categories.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [PrismaModule, CategoriesModule],
})
export class AppModule {}
