import { Module } from "@nestjs/common";
import { CategoriesModule } from "./categories/categories.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { UsersModule } from "./users/users.module.js";
import { ListingsModule } from "./listings/listings.module.js";
import { ProvidersModule } from "./providers/providers.module.js";
import { RequestsModule } from "./requests/requests.module.js";
import { ReviewsModule } from "./reviews/reviews.module.js";
import { MatchingModule } from "./matching/matching.module.js";
import { AdminModule } from "./admin/admin.module.js";

@Module({
  imports: [
    PrismaModule,
    CategoriesModule,
    AuthModule,
    UsersModule,
    ListingsModule,
    ProvidersModule,
    RequestsModule,
    ReviewsModule,
    MatchingModule,
    AdminModule,
  ],
})
export class AppModule {}
