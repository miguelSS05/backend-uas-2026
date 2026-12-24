/** Contrato inmutable para el estado de salud del servicio */
export interface MemoryUsageDTO {
  readonly rssMB: number;
  readonly heapUsedMB: number;
  readonly heapTotalMB: number;
}

export interface HealthStatusDTO {
  readonly status: 'ok' | 'degraded';
  readonly service: string;
  readonly environment: string;
  readonly uptimeSeconds: number;
  readonly timestamp: string;
  readonly memory: MemoryUsageDTO;
}
