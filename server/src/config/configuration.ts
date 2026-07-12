export interface AppConfig {
    nodeEnv: string;
    port: number;
    apiPrefix: string;
    origins: string[];

    databaseUrl: string;

    redisUrl: string;

    auth: {
        secret: string;
        cookieName: string;
        cookieSecure: boolean;
        cookieSameSite: 'lax' | 'strict' | 'none';
        /** Default session lifetime in seconds (no "remember me"). */
        sessionShortTtl: number;
        /** Extended session lifetime in seconds ("remember me"). */
        sessionLongTtl: number;
        /** Sliding-window extension applied when a session is refreshed (seconds). */
        slidingWindow: number;
        /** Sessions are refreshed when remaining life drops below this threshold (seconds). */
        refreshThreshold: number;
    };

    cloudinary: {
        cloudName: string;
        apiKey: string;
        apiSecret: string;
    };
}

export default (): AppConfig => ({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '5000', 10),
    apiPrefix: process.env.API_PREFIX || 'api',
    origins: process.env.ORIGINS?.split(',') || [],

    databaseUrl: process.env.DATABASE_URL!,

    redisUrl: process.env.REDIS_URL!,

    auth: {
        secret: process.env.AUTH_SECRET!,
        cookieName: process.env.AUTH_COOKIE_NAME ?? 'app_session',
        cookieSecure: (process.env.AUTH_COOKIE_SECURE ?? (process.env.NODE_ENV === 'production' ? 'true' : 'false')) === 'true',
        cookieSameSite: (process.env.AUTH_COOKIE_SAMESITE ?? 'lax') as 'lax' | 'strict' | 'none',
        sessionShortTtl: parseInt(process.env.SESSION_SHORT_TTL ?? '86400', 10),
        sessionLongTtl: parseInt(process.env.SESSION_LONG_TTL ?? '2592000', 10),
        slidingWindow: parseInt(process.env.SESSION_SLIDING_WINDOW ?? '86400', 10),
        refreshThreshold: parseInt(process.env.SESSION_REFRESH_THRESHOLD ?? '43200', 10),
    },

    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
        apiKey: process.env.CLOUDINARY_API_KEY!,
        apiSecret: process.env.CLOUDINARY_API_SECRET!,
    },
});
