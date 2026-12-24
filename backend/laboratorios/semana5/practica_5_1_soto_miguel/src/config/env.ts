export type NodeEnvironment = 'development' | 'production' | 'test';

export interface IEnvConfig {
  readonly port: number;
  readonly host: string;
  readonly nodeEnv: NodeEnvironment;
}

function parseNodeEnv(raw: string | undefined): NodeEnvironment {
  if (raw === 'production' || raw === 'test' || raw === 'development') {
    return raw;
  }
  return 'development';
}

function parsePort(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === '') {
    return 3000;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
    throw new Error(`Variable de entorno PORT inválida: "${raw}". Debe ser un entero entre 0 y 65535.`);
  }
  return parsed;
}

export function loadEnvConfig(): IEnvConfig {
  return {
    port: parsePort(process.env.PORT),
    host: process.env.HOST ?? '127.0.0.1',
    nodeEnv: parseNodeEnv(process.env.NODE_ENV),
  };
}
