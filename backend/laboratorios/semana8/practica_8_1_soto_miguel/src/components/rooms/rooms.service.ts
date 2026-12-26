import crypto from 'node:crypto';
import type { CreateRoomDTO } from './dto/create-room.dto.js';

export interface IRoomRecord extends CreateRoomDTO {
  readonly id: string;
  readonly status: 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'MAINTENANCE';
  readonly createdAt: string;
  readonly createdBy: string;
}

/**
 * Servicio de dominio de habitaciones (agnóstico de Express).
 * Asigna internamente los campos controlados por el servidor (`id`, `status`, `createdAt`),
 * impidiendo que el cliente pueda inyectarlos vía Mass Assignment.
 */
export class RoomsService {
  private readonly store: IRoomRecord[] = [];

  public create(dto: CreateRoomDTO, createdBy: string): IRoomRecord {
    const record: IRoomRecord = {
      id: crypto.randomUUID(),
      number: dto.number,
      type: dto.type,
      pricePerNight: dto.pricePerNight,
      capacity: dto.capacity,
      hotelId: dto.hotelId,
      status: 'AVAILABLE',
      createdAt: new Date().toISOString(),
      createdBy,
    };

    this.store.push(record);
    return record;
  }

  public findAll(): readonly IRoomRecord[] {
    return [...this.store];
  }
}
