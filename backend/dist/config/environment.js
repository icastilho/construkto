"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.environment = exports.features = exports.reports = exports.ocr = exports.monitoring = exports.logging = exports.security = exports.redis = exports.whatsapp = exports.email = exports.storage = exports.googleCloud = exports.auth = exports.database = exports.app = exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
// Load environment variables
dotenv_1.default.config();
// Environment validation schema
const envSchema = zod_1.z.object({
    // Application
    NODE_ENV: zod_1.z.enum(['development', 'staging', 'production']).default('development'),
    PORT: zod_1.z.coerce.number().default(3001),
    HOST: zod_1.z.string().default('0.0.0.0'),
    APP_NAME: zod_1.z.string().default('Construkto API'),
    API_VERSION: zod_1.z.string().default('v1'),
    // Database
    DB_HOST: zod_1.z.string().default('localhost'),
    DB_PORT: zod_1.z.coerce.number().default(5432),
    DB_NAME: zod_1.z.string().default('construkto'),
    DB_USER: zod_1.z.string().default('construkto'),
    DB_PASSWORD: zod_1.z.string(),
    DB_SSL: zod_1.z.coerce.boolean().default(false),
    DB_MAX_CONNECTIONS: zod_1.z.coerce.number().default(20),
    DB_MIN_CONNECTIONS: zod_1.z.coerce.number().default(5),
    DB_IDLE_TIMEOUT: zod_1.z.coerce.number().default(30000),
    DB_CONNECTION_TIMEOUT: zod_1.z.coerce.number().default(5000),
    // Authentication
    JWT_SECRET: zod_1.z.string(),
    JWT_EXPIRES_IN: zod_1.z.string().default('24h'),
    JWT_REFRESH_SECRET: zod_1.z.string(),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().default('7d'),
    BCRYPT_ROUNDS: zod_1.z.coerce.number().default(12),
    // Google Cloud Services
    GOOGLE_CLOUD_PROJECT_ID: zod_1.z.string(),
    GOOGLE_CLOUD_KEY_FILE: zod_1.z.string().optional(),
    GOOGLE_CLOUD_VISION_API_KEY: zod_1.z.string().optional(),
    GOOGLE_CLOUD_STORAGE_BUCKET: zod_1.z.string(),
    // File Storage
    MAX_FILE_SIZE: zod_1.z.coerce.number().default(10 * 1024 * 1024), // 10MB
    ALLOWED_IMAGE_TYPES: zod_1.z.string().default('image/jpeg,image/png,image/webp'),
    PHOTO_COMPRESSION_QUALITY: zod_1.z.coerce.number().default(85),
    THUMBNAIL_SIZE: zod_1.z.coerce.number().default(300),
    // Email Services
    EMAIL_SERVICE: zod_1.z.enum(['smtp', 'sendgrid', 'brevo']).default('smtp'),
    SMTP_HOST: zod_1.z.string().optional(),
    SMTP_PORT: zod_1.z.coerce.number().optional(),
    SMTP_USER: zod_1.z.string().optional(),
    SMTP_PASSWORD: zod_1.z.string().optional(),
    SENDGRID_API_KEY: zod_1.z.string().optional(),
    BREVO_API_KEY: zod_1.z.string().optional(),
    FROM_EMAIL: zod_1.z.string().email().default('noreply@construkto.com'),
    FROM_NAME: zod_1.z.string().default('Construkto'),
    // WhatsApp Integration
    WHATSAPP_API_URL: zod_1.z.string().optional(),
    WHATSAPP_API_TOKEN: zod_1.z.string().optional(),
    WHATSAPP_PHONE_ID: zod_1.z.string().optional(),
    // Redis (for queues and caching)
    REDIS_URL: zod_1.z.string().default('redis://localhost:6379'),
    REDIS_PASSWORD: zod_1.z.string().optional(),
    // Security
    CORS_ORIGIN: zod_1.z.string().default('*'),
    RATE_LIMIT_WINDOW: zod_1.z.coerce.number().default(900000), // 15 minutes
    RATE_LIMIT_MAX: zod_1.z.coerce.number().default(100),
    HELMET_CSP: zod_1.z.coerce.boolean().default(true),
    // Logging
    LOG_LEVEL: zod_1.z.enum(['error', 'warn', 'info', 'debug']).default('info'),
    LOG_FORMAT: zod_1.z.enum(['json', 'simple']).default('json'),
    // Monitoring
    HEALTH_CHECK_ENABLED: zod_1.z.coerce.boolean().default(true),
    METRICS_ENABLED: zod_1.z.coerce.boolean().default(true),
    // OCR Configuration
    OCR_CONFIDENCE_THRESHOLD: zod_1.z.coerce.number().default(0.7),
    OCR_MAX_PROCESSING_TIME: zod_1.z.coerce.number().default(30000), // 30 seconds
    OCR_RETRY_ATTEMPTS: zod_1.z.coerce.number().default(3),
    // Report Generation
    REPORT_GENERATION_ENABLED: zod_1.z.coerce.boolean().default(true),
    WEEKLY_REPORT_TIME: zod_1.z.string().default('18:00'), // 6 PM
    WEEKLY_REPORT_DAY: zod_1.z.coerce.number().default(0), // Sunday
    // Feature Flags
    ENABLE_PHOTO_ENHANCEMENT: zod_1.z.coerce.boolean().default(true),
    ENABLE_SMART_SUGGESTIONS: zod_1.z.coerce.boolean().default(true),
    ENABLE_BACKGROUND_JOBS: zod_1.z.coerce.boolean().default(true),
    ENABLE_WEBHOOK_NOTIFICATIONS: zod_1.z.coerce.boolean().default(false),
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
exports.config = {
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
};
// Export individual configurations for convenience
exports.app = exports.config.app, exports.database = exports.config.database, exports.auth = exports.config.auth, exports.googleCloud = exports.config.googleCloud, exports.storage = exports.config.storage, exports.email = exports.config.email, exports.whatsapp = exports.config.whatsapp, exports.redis = exports.config.redis, exports.security = exports.config.security, exports.logging = exports.config.logging, exports.monitoring = exports.config.monitoring, exports.ocr = exports.config.ocr, exports.reports = exports.config.reports, exports.features = exports.config.features;
// For compatibility with different import styles
exports.environment = {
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
exports.default = exports.config;
//# sourceMappingURL=environment.js.map