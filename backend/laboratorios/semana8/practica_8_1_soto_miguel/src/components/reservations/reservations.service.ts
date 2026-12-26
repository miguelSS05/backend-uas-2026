import crypto from 'node:crypto';
import type { CreateReservationDTO } from './dto/create-reservation.dto.js';

export interface IReservationRecord extends CreateReservationDTO {
  readonly id: string;
  readonly status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  readonly createdAt: string;
  readonly createdBy: string;
}

export class ReservationsService {
  private readonly store: IReservationRecord[] = [];

  public create(dto: CreateReservationDTO, createdBy: string): IReservationRecord {
    const record: IReservationRecord = {
      id: crypto.randomUUID(),
      roomId: dto.roomId,
      guestId: dto.guestId,
      checkInDate: dto.checkInDate,
      checkOutDate: dto.checkOutDate,
      guestsCount: dto.guestsCount,
      ...(dto.specialRequests !== undefined ? { specialRequests: dto.specialRequests } : {}),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      createdBy,
    };

    this.store.push(record);
    return record;
  }

  public findAll(): readonly IReservationRecord[] {
    return [...this.store];
  }
}
