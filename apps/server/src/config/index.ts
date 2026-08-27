import { DEFAULT_SERVER_HOST, DEFAULT_SERVER_PORT } from '@sfg/shared';

export const config = {
  port: Number(process.env.PORT) || DEFAULT_SERVER_PORT,
  host: process.env.HOST || DEFAULT_SERVER_HOST,
  nodeEnv: process.env.NODE_ENV || 'development'
};
