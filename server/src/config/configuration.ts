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
    },
});
