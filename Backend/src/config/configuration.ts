import { envSchema, type EnvConfig } from "./env.validation";

const configuration = () => {
  // Validate environment variables
  const env = envSchema.parse(process.env);

  return {
    // Application
    port: env.PORT,
    apiPrefix: env.API_PREFIX,
    nodeEnv: env.NODE_ENV,

    // Database
    database: {
      url: env.DATABASE_URL,
    },

    // Redis
    redis: {
      host: env.REDIS_HOST,
      port: env.REDIS_PORT,
      password: env.REDIS_PASSWORD,
      db: env.REDIS_DB,
    },

    // JWT
    jwt: {
      secret: env.JWT_SECRET,
      accessExpiry: env.JWT_ACCESS_EXPIRY,
      refreshSecret: env.JWT_REFRESH_SECRET,
      refreshExpiry: env.JWT_REFRESH_EXPIRY,
    },

    // Encryption
    encryption: {
      key: env.ENCRYPTION_KEY,
    },

    // PayOS
    payos: {
      clientId: env.PAYOS_CLIENT_ID,
      apiKey: env.PAYOS_API_KEY,
      checksumKey: env.PAYOS_CHECKSUM_KEY,
      webhookUrl: env.PAYOS_WEBHOOK_URL,
    },

    // PayPal
    paypal: {
      clientId: env.PAYPAL_CLIENT_ID,
      clientSecret: env.PAYPAL_CLIENT_SECRET,
      mode: env.PAYPAL_MODE,
      webhookId: env.PAYPAL_WEBHOOK_ID,
    },

    // Cloudflare R2
    r2: {
      accountId: env.R2_ACCOUNT_ID,
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      bucketName: env.R2_BUCKET_NAME,
      publicUrl: env.R2_PUBLIC_URL,
    },

    // Email
    email: {
      resendApiKey: env.RESEND_API_KEY,
      smtp: {
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
        from: env.SMTP_FROM,
      },
    },

    // Google Sheets
    googleSheets: {
      serviceAccountEmail: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      privateKey: env.GOOGLE_PRIVATE_KEY,
      topupSpreadsheetId: env.TOPUP_SPREADSHEET_ID,
      skinsSpreadsheetId: env.SKINS_SPREADSHEET_ID,
    },

    // Frontend
    frontend: {
      url: env.FRONTEND_URL,
      allowedOrigins: env.ALLOWED_ORIGINS.split(","),
    },

    // Monitoring
    sentry: {
      dsn: env.SENTRY_DSN,
    },

    // Rate limiting
    rateLimit: {
      ttl: env.RATE_LIMIT_TTL,
      max: env.RATE_LIMIT_MAX,
    },

    // AI
    ai: {
      geminiApiKey: env.GEMINI_API_KEY,
    },
  };
};

export default configuration;

export type AppConfig = ReturnType<typeof configuration>;
export { type EnvConfig };
