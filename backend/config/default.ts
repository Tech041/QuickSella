import "dotenv/config";

function requiredEnvironmentVariable(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const port = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const config = {
  port,
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:3000",
  dbUri: requiredEnvironmentVariable("MONGO_URI", process.env.MONGO_URI),
  jwtSecret: requiredEnvironmentVariable("JWT_SECRET", process.env.JWT_SECRET),
};

export default config;
