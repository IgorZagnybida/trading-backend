export default () => ({
  nodeEnv: process.env.NODE_ENV,
  port: parseInt(process.env.PORT ?? "3000", 10),
  mongoUri: process.env.MONGO_URI,
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessTtl: parseInt(process.env.JWT_ACCESS_TTL ?? "900", 10),
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshTtl: parseInt(process.env.JWT_REFRESH_TTL ?? "604800", 10),
  },
  cookie: {
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: process.env.COOKIE_SAME_SITE ?? "lax",
    domain: process.env.COOKIE_DOMAIN || undefined,
  },
  admin: {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  },
  clientOrigin: process.env.CLIENT_ORIGIN,
  binance: {
    wsBaseUrl: process.env.BINANCE_WS_BASE_URL,
  },
});
