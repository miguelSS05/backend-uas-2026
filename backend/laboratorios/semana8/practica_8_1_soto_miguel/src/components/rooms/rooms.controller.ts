import type { Request, Response } from 'express';
import type { CreateRoomDTO } from './dto/create-room.dto.js';
import { RoomsService } from './rooms.service.js';

export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  /**
   * Al llegar a este controlador, `req.body` ya fue verificado por `validateSchema(CreateRoomSchema, 'body')`,
   * garantizando que contiene exclusivamente las 5 propiedades tipadas de `CreateRoomDTO`.
   */
  public create = (req: Request, res: Response): void => {
    const dto = req.body as CreateRoomDTO;
    const actorEmail = req.user?.email ?? 'system';
    const createdRoom = this.roomsService.create(dto, actorEmail);

    res.status(201).json({
      message: 'Habitación registrada exitosamente.',
      data: createdRoom,
      validatedKeys: Object.keys(dto),
    });
  };

  public list = (_req: Request, res: Response): void => {
    const rooms = this.roomsService.findAll();
    res.status(200).json({
      count: rooms.length,
      data: rooms,
    });
  };
}
