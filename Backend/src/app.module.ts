import { Module } from "@nestjs/common";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { ScheduleModule } from "@nestjs/schedule";
import { APP_FILTER, APP_INTERCEPTOR, APP_GUARD } from "@nestjs/core";
import { LoggerModule } from "nestjs-pino";
import { CacheModule } from "@nestjs/cache-manager";
import { EventsModule } from "./events/events.module";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ConfigModule } from "./config/config.module";
import { ConfigService } from "@nestjs/config";
import { PrismaModule } from "./database/prisma.module";
import { CommonModule } from "./common/common.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { DomainTypesModule } from "./modules/domain-types/domain-types.module";
import { ProductsModule } from "./modules/products/products.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { WalletModule } from "./modules/wallet/wallet.module";
import { WithdrawModule } from "./modules/withdraw/withdraw.module";
import { TopupModule } from "./modules/topup/topup.module";
import { SkinsModule } from "./modules/skins/skins.module";
import { StatsModule } from "./modules/stats/stats.module";
import { JobsModule } from "./jobs/jobs.module";
import { ChatModule } from "./modules/chat/chat.module";
import { NotificationModule } from "./modules/notification/notification.module";
import { BlogModule } from "./modules/blog/blog.module";
import { UsersModule } from "./modules/users/users.module";
import { HealthModule } from "./modules/health/health.module";
import { SyncModule } from "./modules/sync/sync.module";
import { LeaderboardModule } from "./modules/leaderboard/leaderboard.module";
import { ActivityLogModule } from "./modules/activity-log/activity-log.module";
import { ReactionsModule } from "./modules/reactions/reactions.module";
import { SettingsModule } from "./modules/settings/settings.module";
import { DepositPromotionsModule } from "./modules/deposit-promotions/deposit-promotions.module";
import { MailModule } from "./modules/mail/mail.module";
import { StorageModule } from "./modules/storage/storage.module";
import { ImportModule } from "./modules/import/import.module";
import { TranslationModule } from "./modules/translation/translation.module";
import { ServiceProjectsModule } from "./modules/service-projects/service-projects.module";
import { RefundReportsModule } from "./modules/refund-reports/refund-reports.module";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { RedisThrottlerStorageService } from "./common/throttler/redis-throttler.storage";

@Module({
  imports: [
    // Structured Logging
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV !== "production"
            ? { target: "pino-pretty" }
            : undefined,
        autoLogging: true,
        serializers: {
          req: (req) => ({
            id: req.id,
            method: req.method,
            url: req.url,
          }),
        },
      },
    }),

    // Queue Config - DISABLED: Using direct delivery instead of queue
    // Redis is still needed for WebSocket and Rate Limiting
    // Uncomment when Redis queue is needed
    // BullModule.forRootAsync({
    //   imports: [ConfigModule],
    //   useFactory: async (configService: ConfigService) => ({
    //     connection: {
    //       host: configService.get('redis.host'),
    //       port: configService.get('redis.port'),
    //       password: configService.get('redis.password'),
    //     },
    //   }),
    //   inject: [ConfigService],
    // }),

    // Memory Cache (Global)
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        ttl: 60 * 1000, // 1 minute default
        max: 100, // max 100 items in memory
      }),
      inject: [ConfigService],
    }),

    // Custom configuration with validation
    ConfigModule,

    // Event-driven communication (replaces forwardRef circular deps)
    EventsModule,

    // Rate limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: config.get("rateLimit.ttl") * 1000,
            limit: config.get("rateLimit.max"),
          },
        ],
        storage: new RedisThrottlerStorageService(config),
      }),
    }),

    // Cron jobs
    ScheduleModule.forRoot(),

    // Database
    PrismaModule,

    // Common utilities
    CommonModule,

    // Authentication
    AuthModule,

    // Categories
    CategoriesModule,

    // Domain Types
    DomainTypesModule,

    // Products
    ProductsModule,

    // Orders
    OrdersModule,

    // Payments
    PaymentsModule,

    // Wallet
    WalletModule,

    // Withdraw
    WithdrawModule,

    // Topup
    TopupModule,

    // Skins
    SkinsModule,

    // Stats
    StatsModule,

    // Cron Jobs
    JobsModule,

    // Chat
    ChatModule,

    // Notification
    NotificationModule,

    // Leaderboard
    LeaderboardModule,

    // Blog
    BlogModule,

    // Users
    UsersModule,

    // Health Checks
    HealthModule,

    // Sync
    SyncModule,

    // Activity Logs (Global)
    ActivityLogModule,

    // Product Reactions (Likes & Comments)
    ReactionsModule,

    // System Settings
    SettingsModule,

    // Deposit Promotions
    DepositPromotionsModule,

    // Email Service (Global)
    MailModule,

    // Cloudflare R2 Storage (Global)
    StorageModule,

    // Import (Steam Games + Gacha Games)
    ImportModule,

    // Translation (Google Translate)
    TranslationModule,

    // Service Projects (Web Dev / Fix Code / App)
    ServiceProjectsModule,

    // Refund Reports (User requests refund after delivery)
    RefundReportsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Global exception filter
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    // Global response interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    // Global Rate Limiting
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
