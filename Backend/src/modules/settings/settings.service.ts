import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { CreateSettingDto, UpdateSettingDto } from "./dto/settings.dto";

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  // Get all settings (admin only)
  async findAll(category?: string) {
    const where: any = {};
    if (category) where.category = category;

    return this.prisma.systemSetting.findMany({
      where,
      orderBy: [{ category: "asc" }, { key: "asc" }],
      include: {
        updatedBy: {
          select: { id: true, email: true, fullName: true },
        },
      },
    });
  }

  // Get public settings only (for frontend without auth)
  async findPublic() {
    const settings = await this.prisma.systemSetting.findMany({
      where: { isPublic: true },
      select: {
        key: true,
        value: true,
        type: true,
      },
    });

    // Convert to key-value object
    return settings.reduce(
      (acc, s) => {
        acc[s.key] = this.parseValue(s.value, s.type);
        return acc;
      },
      {} as Record<string, any>,
    );
  }

  // Get single setting by key
  async findByKey(key: string) {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key },
      include: {
        updatedBy: {
          select: { id: true, email: true, fullName: true },
        },
      },
    });

    if (!setting) {
      throw new NotFoundException(`Setting '${key}' not found`);
    }

    return setting;
  }

  // Get setting value (parsed)
  async getValue<T = string>(key: string, defaultValue?: T): Promise<T> {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key },
      select: { value: true, type: true },
    });

    if (!setting) {
      return defaultValue as T;
    }

    return this.parseValue(setting.value, setting.type) as T;
  }

  // Create new setting
  async create(dto: CreateSettingDto, adminId: string) {
    return this.prisma.systemSetting.create({
      data: {
        key: dto.key,
        value: dto.value,
        type: dto.type || "STRING",
        category: dto.category || "GENERAL",
        description: dto.description,
        isPublic: dto.isPublic || false,
        updatedById: adminId,
      },
    });
  }

  // Update setting by key
  async update(key: string, dto: UpdateSettingDto, adminId: string) {
    const existing = await this.prisma.systemSetting.findUnique({
      where: { key },
    });
    if (!existing) {
      throw new NotFoundException(`Setting '${key}' not found`);
    }

    return this.prisma.systemSetting.update({
      where: { key },
      data: {
        ...dto,
        updatedById: adminId,
      },
    });
  }

  // Bulk update settings
  async bulkUpdate(
    settings: { key: string; value: string }[],
    adminId: string,
  ) {
    const results = await Promise.all(
      settings.map(async ({ key, value }) => {
        return this.prisma.systemSetting.upsert({
          where: { key },
          update: { value, updatedById: adminId },
          create: {
            key,
            value,
            type: "STRING",
            category: "GENERAL",
            updatedById: adminId,
          },
        });
      }),
    );
    return results;
  }

  // Delete setting
  async delete(key: string) {
    const existing = await this.prisma.systemSetting.findUnique({
      where: { key },
    });
    if (!existing) {
      throw new NotFoundException(`Setting '${key}' not found`);
    }

    return this.prisma.systemSetting.delete({ where: { key } });
  }

  // Helper: Parse value based on type
  private parseValue(value: string, type: string): any {
    switch (type) {
      case "NUMBER":
        return parseFloat(value);
      case "BOOLEAN":
        return value === "true" || value === "1";
      case "JSON":
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      default:
        return value;
    }
  }

  // Seed default settings
  async seedDefaults() {
    const defaults = [
      // Site Settings
      {
        key: "site.name",
        value: "DailyAcc247",
        type: "STRING",
        category: "SITE",
        isPublic: true,
        description: "Tên website",
      },
      {
        key: "site.description",
        value: "Nền tảng mua bán tài khoản game uy tín",
        type: "STRING",
        category: "SITE",
        isPublic: true,
      },
      {
        key: "site.logo",
        value: "/logo.png",
        type: "STRING",
        category: "SITE",
        isPublic: true,
      },
      {
        key: "site.favicon",
        value: "/favicon.ico",
        type: "STRING",
        category: "SITE",
        isPublic: true,
      },

      // Payment Settings
      {
        key: "payment.payos.enabled",
        value: "true",
        type: "BOOLEAN",
        category: "PAYMENT",
        isPublic: true,
      },
      {
        key: "payment.paypal.enabled",
        value: "true",
        type: "BOOLEAN",
        category: "PAYMENT",
        isPublic: true,
      },
      {
        key: "payment.wallet.enabled",
        value: "true",
        type: "BOOLEAN",
        category: "PAYMENT",
        isPublic: true,
      },

      // Email Settings
      {
        key: "email.notifications.enabled",
        value: "false",
        type: "BOOLEAN",
        category: "EMAIL",
        isPublic: false,
      },
      {
        key: "email.sender.name",
        value: "DailyAcc247",
        type: "STRING",
        category: "EMAIL",
        isPublic: false,
      },
      {
        key: "email.sender.address",
        value: "noreply@dailyacc247.com",
        type: "STRING",
        category: "EMAIL",
        isPublic: false,
      },

      // Security Settings
      {
        key: "security.2fa.required",
        value: "false",
        type: "BOOLEAN",
        category: "SECURITY",
        isPublic: false,
      },
      {
        key: "security.password.minLength",
        value: "8",
        type: "NUMBER",
        category: "SECURITY",
        isPublic: false,
      },

      // Chat Settings
      {
        key: "chat.autoReply.enabled",
        value: "true",
        type: "BOOLEAN",
        category: "CHAT",
        isPublic: false,
      },
      {
        key: "chat.workingHours.start",
        value: "09:00",
        type: "STRING",
        category: "CHAT",
        isPublic: true,
      },
      {
        key: "chat.workingHours.end",
        value: "22:00",
        type: "STRING",
        category: "CHAT",
        isPublic: true,
      },

      // Skin Pricing Settings
      {
        key: "skins.markup",
        value: "15",
        type: "NUMBER",
        category: "SKINS",
        isPublic: false,
        description: "Markup % on market price for auto-pricing",
      },
      {
        key: "skins.usdToVnd",
        value: "25300",
        type: "NUMBER",
        category: "SKINS",
        isPublic: false,
        description: "USD to VND exchange rate",
      },
      {
        key: "skins.cnyToVnd",
        value: "3500",
        type: "NUMBER",
        category: "SKINS",
        isPublic: false,
        description: "Buff163 CNY to VND exchange rate",
      },
      {
        key: "skins.autoPrice",
        value: "true",
        type: "BOOLEAN",
        category: "SKINS",
        isPublic: false,
        description: "Auto-calculate selling price from market price",
      },
      {
        key: "skins.dataVersion",
        value: "1",
        type: "NUMBER",
        category: "SKINS",
        isPublic: true,
        description: "Data version for client-side cache invalidation",
      },

      // Currency Settings
      {
        key: "currency.depositRate",
        value: "10000",
        type: "NUMBER",
        category: "CURRENCY",
        isPublic: true,
        description:
          "PayPal deposit rate: 1 USD = X VND (lower than market to compensate PayPal fees)",
      },
    ];

    for (const setting of defaults) {
      await this.prisma.systemSetting.upsert({
        where: { key: setting.key },
        update: {}, // Don't overwrite if exists
        create: setting,
      });
    }

    return { message: `Seeded ${defaults.length} default settings` };
  }
}
