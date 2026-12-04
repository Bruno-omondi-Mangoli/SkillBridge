
import { Module } from "@nestjs/common";
import { CategoriesModule } from "./categories/categories.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { UsersModule } from "./users/users.module.js";
import { ListingsModule } from "./listings/listings.module.js";

@Module({
  imports: [
    PrismaModule,
    CategoriesModule,
    AuthModule,
    UsersModule,
    ListingsModule,
  ],
})
export class AppModule {}
