import type { HealthStatusDTO } from '@dtos/health.dto.js';

function bytesToMB(bytes: number): number {
  return Number((bytes / (1024 * 1024)).toFixed(2));
}

/**
 * Servicio de salud del sistema (agnóstico de Express).
 * Recopila métricas del proceso Node.js y retorna un DTO inmutable.
 */
export class HealthService {
  private readonly serviceName: string;
  private readonly environment: string;

  constructor(
    serviceName: string = process.env.SERVICE_NAME ?? 'pms-backend-api',
    environment: string = process.env.NODE_ENV ?? 'development'
  ) {
    this.serviceName = serviceName;
    this.environment = environment;
  }

  public getStatus(): HealthStatusDTO {
    const mem = process.memoryUsage();
    return {
      status: 'ok',
      service: this.serviceName,
      environment: this.environment,
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      timestamp: new Date().toISOString(),
      memory: {
        rssMB: bytesToMB(mem.rss),
        heapUsedMB: bytesToMB(mem.heapUsed),
        heapTotalMB: bytesToMB(mem.heapTotal),
      },
    };
  }
}
