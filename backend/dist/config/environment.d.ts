export declare const config: {
    readonly app: {
        readonly name: string;
        readonly version: string;
        readonly environment: "development" | "staging" | "production";
        readonly port: number;
        readonly host: string;
        readonly isDevelopment: boolean;
        readonly isProduction: boolean;
        readonly isStaging: boolean;
    };
    readonly database: {
        readonly host: string;
        readonly port: number;
        readonly name: string;
        readonly user: string;
        readonly password: string;
        readonly ssl: boolean;
        readonly maxConnections: number;
        readonly minConnections: number;
        readonly idleTimeout: number;
        readonly connectionTimeout: number;
    };
    readonly auth: {
        readonly jwtSecret: string;
        readonly jwtExpiresIn: string;
        readonly jwtRefreshSecret: string;
        readonly jwtRefreshExpiresIn: string;
        readonly bcryptRounds: number;
    };
    readonly googleCloud: {
        readonly projectId: string;
        readonly keyFile: string;
        readonly visionApiKey: string;
        readonly storageBucket: string;
    };
    readonly storage: {
        readonly maxFileSize: number;
        readonly allowedImageTypes: string[];
        readonly photoCompressionQuality: number;
        readonly thumbnailSize: number;
    };
    readonly email: {
        readonly service: "smtp" | "sendgrid" | "brevo";
        readonly smtp: {
            readonly host: string;
            readonly port: number;
            readonly user: string;
            readonly password: string;
        };
        readonly sendgrid: {
            readonly apiKey: string;
        };
        readonly brevo: {
            readonly apiKey: string;
        };
        readonly from: {
            readonly email: string;
            readonly name: string;
        };
    };
    readonly whatsapp: {
        readonly apiUrl: string;
        readonly apiToken: string;
        readonly phoneId: string;
    };
    readonly redis: {
        readonly url: string;
        readonly password: string;
    };
    readonly security: {
        readonly corsOrigin: string;
        readonly rateLimit: {
            readonly windowMs: number;
            readonly max: number;
        };
        readonly helmet: {
            readonly contentSecurityPolicy: boolean;
        };
    };
    readonly logging: {
        readonly level: "error" | "warn" | "info" | "debug";
        readonly format: "json" | "simple";
    };
    readonly monitoring: {
        readonly healthCheckEnabled: boolean;
        readonly metricsEnabled: boolean;
    };
    readonly ocr: {
        readonly confidenceThreshold: number;
        readonly maxProcessingTime: number;
        readonly retryAttempts: number;
    };
    readonly reports: {
        readonly enabled: boolean;
        readonly weeklyTime: string;
        readonly weeklyDay: number;
    };
    readonly features: {
        readonly photoEnhancement: boolean;
        readonly smartSuggestions: boolean;
        readonly backgroundJobs: boolean;
        readonly webhookNotifications: boolean;
    };
};
export declare const app: {
    readonly name: string;
    readonly version: string;
    readonly environment: "development" | "staging" | "production";
    readonly port: number;
    readonly host: string;
    readonly isDevelopment: boolean;
    readonly isProduction: boolean;
    readonly isStaging: boolean;
}, database: {
    readonly host: string;
    readonly port: number;
    readonly name: string;
    readonly user: string;
    readonly password: string;
    readonly ssl: boolean;
    readonly maxConnections: number;
    readonly minConnections: number;
    readonly idleTimeout: number;
    readonly connectionTimeout: number;
}, auth: {
    readonly jwtSecret: string;
    readonly jwtExpiresIn: string;
    readonly jwtRefreshSecret: string;
    readonly jwtRefreshExpiresIn: string;
    readonly bcryptRounds: number;
}, googleCloud: {
    readonly projectId: string;
    readonly keyFile: string;
    readonly visionApiKey: string;
    readonly storageBucket: string;
}, storage: {
    readonly maxFileSize: number;
    readonly allowedImageTypes: string[];
    readonly photoCompressionQuality: number;
    readonly thumbnailSize: number;
}, email: {
    readonly service: "smtp" | "sendgrid" | "brevo";
    readonly smtp: {
        readonly host: string;
        readonly port: number;
        readonly user: string;
        readonly password: string;
    };
    readonly sendgrid: {
        readonly apiKey: string;
    };
    readonly brevo: {
        readonly apiKey: string;
    };
    readonly from: {
        readonly email: string;
        readonly name: string;
    };
}, whatsapp: {
    readonly apiUrl: string;
    readonly apiToken: string;
    readonly phoneId: string;
}, redis: {
    readonly url: string;
    readonly password: string;
}, security: {
    readonly corsOrigin: string;
    readonly rateLimit: {
        readonly windowMs: number;
        readonly max: number;
    };
    readonly helmet: {
        readonly contentSecurityPolicy: boolean;
    };
}, logging: {
    readonly level: "error" | "warn" | "info" | "debug";
    readonly format: "json" | "simple";
}, monitoring: {
    readonly healthCheckEnabled: boolean;
    readonly metricsEnabled: boolean;
}, ocr: {
    readonly confidenceThreshold: number;
    readonly maxProcessingTime: number;
    readonly retryAttempts: number;
}, reports: {
    readonly enabled: boolean;
    readonly weeklyTime: string;
    readonly weeklyDay: number;
}, features: {
    readonly photoEnhancement: boolean;
    readonly smartSuggestions: boolean;
    readonly backgroundJobs: boolean;
    readonly webhookNotifications: boolean;
};
export declare const environment: {
    nodeEnv: "development" | "staging" | "production";
    port: number;
    jwt: {
        secret: string;
        expiresIn: string;
        refreshSecret: string;
        refreshExpiresIn: string;
    };
    googleCloud: {
        projectId: string;
        keyFile: string;
        storageBucket: string;
    };
    database: {
        host: string;
        port: number;
        name: string;
        user: string;
        password: string;
        ssl: boolean;
    };
};
export default config;
//# sourceMappingURL=environment.d.ts.map