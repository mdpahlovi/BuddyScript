export interface AppConfig {
    nodeEnv: string;
    port: number;
    apiPrefix: string;
    origins: string[];

    databaseUrl: string;

    redisUrl: string;
}

export default (): AppConfig => ({
    nodeEnv: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '5000', 10),
    apiPrefix: process.env.API_PREFIX || 'api',
    origins: process.env.ORIGINS?.split(',') || [],

    databaseUrl: process.env.DATABASE_URL!,

    redisUrl: process.env.REDIS_URL!,
});
