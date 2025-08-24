import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables
dotenv.config();

// Environment validation schema
const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default('0.0.0.0'),
  APP_NAME: z.string().default('Construkto API'),
  API_VERSION: z.string().default('v1'),
  
  // Database
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string().default('construkto'),
  DB_USER: z.string().default('construkto'),
  DB_PASSWORD: z.string(),
  DB_SSL: z.coerce.boolean().default(false),
  DB_MAX_CONNECTIONS: z.coerce.number().default(20),
  DB_MIN_CONNECTIONS: z.coerce.number().default(5),
  DB_IDLE_TIMEOUT: z.coerce.number().default(30000),
  DB_CONNECTION_TIMEOUT: z.coerce.number().default(5000),
  
  // Authentication
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default('24h'),
  JWT_REFRESH_SECRET: z.string(),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_ROUNDS: z.coerce.number().default(12),
  
  // Google Cloud Services
  GOOGLE_CLOUD_PROJECT_ID: z.string(),
  GOOGLE_CLOUD_KEY_FILE: z.string().optional(),
  GOOGLE_CLOUD_VISION_API_KEY: z.string().optional(),
  GOOGLE_CLOUD_STORAGE_BUCKET: z.string(),
  
  // File Storage
  MAX_FILE_SIZE: z.coerce.number().default(10 * 1024 * 1024), // 10MB
  ALLOWED_IMAGE_TYPES: z.string().default('image/jpeg,image/png,image/webp'),
  PHOTO_COMPRESSION_QUALITY: z.coerce.number().default(85),
  THUMBNAIL_SIZE: z.coerce.number().default(300),
  
  // Email Services
  EMAIL_SERVICE: z.enum(['smtp', 'sendgrid', 'brevo']).default('smtp'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SENDGRID_API_KEY: z.string().optional(),
  BREVO_API_KEY: z.string().optional(),
  FROM_EMAIL: z.string().email().default('noreply@construkto.com'),
  FROM_NAME: z.string().default('Construkto'),
  
  // WhatsApp Integration
  WHATSAPP_API_URL: z.string().optional(),
  WHATSAPP_API_TOKEN: z.string().optional(),
  WHATSAPP_PHONE_ID: z.string().optional(),
  
  // Redis (for queues and caching)
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_PASSWORD: z.string().optional(),
  
  // Security
  CORS_ORIGIN: z.string().default('*'),
  RATE_LIMIT_WINDOW: z.coerce.number().default(900000), // 15 minutes
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  HELMET_CSP: z.coerce.boolean().default(true),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FORMAT: z.enum(['json', 'simple']).default('json'),
  
  // Monitoring
  HEALTH_CHECK_ENABLED: z.coerce.boolean().default(true),
  METRICS_ENABLED: z.coerce.boolean().default(true),
  
  // OCR Configuration
  OCR_CONFIDENCE_THRESHOLD: z.coerce.number().default(0.7),
  OCR_MAX_PROCESSING_TIME: z.coerce.number().default(30000), // 30 seconds
  OCR_RETRY_ATTEMPTS: z.coerce.number().default(3),
  
  // Report Generation
  REPORT_GENERATION_ENABLED: z.coerce.boolean().default(true),
  WEEKLY_REPORT_TIME: z.string().default('18:00'), // 6 PM
  WEEKLY_REPORT_DAY: z.coerce.number().default(0), // Sunday
  
  // Feature Flags
  ENABLE_PHOTO_ENHANCEMENT: z.coerce.boolean().default(true),
  ENABLE_SMART_SUGGESTIONS: z.coerce.boolean().default(true),
  ENABLE_BACKGROUND_JOBS: z.coerce.boolean().default(true),
  ENABLE_WEBHOOK_NOTIFICATIONS: z.coerce.boolean().default(false),
});

// Validate environment variables
const envResult = envSchema.safeParse(process.env);

if (!envResult.success) {
  console.error('❌ Invalid environment variables:');
  console.error(envResult.error.format());
  process.exit(1);
}

const env = envResult.data;

// Configuration object with typed environment variables
export const config = {
  app: {
    name: env.APP_NAME,
    version: env.API_VERSION,
    environment: env.NODE_ENV,
    port: env.PORT,
    host: env.HOST,
    isDevelopment: env.NODE_ENV === 'development',
    isProduction: env.NODE_ENV === 'production',
    isStaging: env.NODE_ENV === 'staging',
  },
  
  database: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    name: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    ssl: env.DB_SSL,
    maxConnections: env.DB_MAX_CONNECTIONS,
    minConnections: env.DB_MIN_CONNECTIONS,
    idleTimeout: env.DB_IDLE_TIMEOUT,
    connectionTimeout: env.DB_CONNECTION_TIMEOUT,
  },
  
  auth: {
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN,
    jwtRefreshSecret: env.JWT_REFRESH_SECRET,
    jwtRefreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
    bcryptRounds: env.BCRYPT_ROUNDS,
  },
  
  googleCloud: {
    projectId: env.GOOGLE_CLOUD_PROJECT_ID,
    keyFile: env.GOOGLE_CLOUD_KEY_FILE,
    visionApiKey: env.GOOGLE_CLOUD_VISION_API_KEY,
    storageBucket: env.GOOGLE_CLOUD_STORAGE_BUCKET,
  },
  
  storage: {
    maxFileSize: env.MAX_FILE_SIZE,
    allowedImageTypes: env.ALLOWED_IMAGE_TYPES.split(','),
    photoCompressionQuality: env.PHOTO_COMPRESSION_QUALITY,
    thumbnailSize: env.THUMBNAIL_SIZE,
  },
  
  email: {
    service: env.EMAIL_SERVICE,
    smtp: {
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
      password: env.SMTP_PASSWORD,
    },
    sendgrid: {
      apiKey: env.SENDGRID_API_KEY,
    },
    brevo: {
      apiKey: env.BREVO_API_KEY,
    },
    from: {
      email: env.FROM_EMAIL,
      name: env.FROM_NAME,
    },
  },
  
  whatsapp: {
    apiUrl: env.WHATSAPP_API_URL,
    apiToken: env.WHATSAPP_API_TOKEN,
    phoneId: env.WHATSAPP_PHONE_ID,
  },
  
  redis: {
    url: env.REDIS_URL,
    password: env.REDIS_PASSWORD,
  },
  
  security: {
    corsOrigin: env.CORS_ORIGIN,
    rateLimit: {
      windowMs: env.RATE_LIMIT_WINDOW,
      max: env.RATE_LIMIT_MAX,
    },
    helmet: {
      contentSecurityPolicy: env.HELMET_CSP,
    },
  },
  
  logging: {
    level: env.LOG_LEVEL,
    format: env.LOG_FORMAT,
  },
  
  monitoring: {
    healthCheckEnabled: env.HEALTH_CHECK_ENABLED,
    metricsEnabled: env.METRICS_ENABLED,
  },
  
  ocr: {
    confidenceThreshold: env.OCR_CONFIDENCE_THRESHOLD,
    maxProcessingTime: env.OCR_MAX_PROCESSING_TIME,
    retryAttempts: env.OCR_RETRY_ATTEMPTS,
  },
  
  reports: {
    enabled: env.REPORT_GENERATION_ENABLED,
    weeklyTime: env.WEEKLY_REPORT_TIME,
    weeklyDay: env.WEEKLY_REPORT_DAY,
  },
  
  features: {
    photoEnhancement: env.ENABLE_PHOTO_ENHANCEMENT,
    smartSuggestions: env.ENABLE_SMART_SUGGESTIONS,
    backgroundJobs: env.ENABLE_BACKGROUND_JOBS,
    webhookNotifications: env.ENABLE_WEBHOOK_NOTIFICATIONS,
  },
} as const;

// Export individual configurations for convenience
export const {
  app,
  database,
  auth,
  googleCloud,
  storage,
  email,
  whatsapp,
  redis,
  security,
  logging,
  monitoring,
  ocr,
  reports,
  features,
} = config;

// For compatibility with different import styles
export const environment = {
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshSecret: env.JWT_REFRESH_SECRET,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  },
  googleCloud: {
    projectId: env.GOOGLE_CLOUD_PROJECT_ID,
    keyFile: env.GOOGLE_CLOUD_KEY_FILE,
    storageBucket: env.GOOGLE_CLOUD_STORAGE_BUCKET,
  },
  database: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    name: env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    ssl: env.DB_SSL,
  }
};

export default config;