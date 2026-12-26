import type { Request, Response } from 'express';
import type { CreateReservationDTO } from './dto/create-reservation.dto.js';
import { ReservationsService } from './reservations.service.js';

export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  public create = (req: Request, res: Response): void => {
    const dto = req.body as CreateReservationDTO;
    const actorEmail = req.user?.email ?? 'system';
    const created = this.reservationsService.create(dto, actorEmail);

    res.status(201).json({
      message: 'Reservación creada exitosamente.',
      data: created,
      validatedKeys: Object.keys(dto),
    });
  };

  public list = (_req: Request, res: Response): void => {
    const reservations = this.reservationsService.findAll();
    res.status(200).json({
      count: reservations.length,
      data: reservations,
    });
  };
}
