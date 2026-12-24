import type { Request, Response, NextFunction } from 'express';
import type { CreateProjectDTO, UpdateProjectStatusDTO } from '@dtos/project.dto.js';
import type { ProjectService } from '@services/project.service.js';

/**
 * Traductor HTTP para el recurso /api/v1/projects.
 * Extrae parámetros de Express, invoca ProjectService y formatea respuestas HTTP.
 */
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  public readonly getAll = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      const projects = this.projectService.findAll();
      res.status(200).json({ count: projects.length, data: projects });
    } catch (error: unknown) {
      next(error);
    }
  };

  public readonly getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const id = Number(req.params.id);
      const project = this.projectService.findById(id);
      res.status(200).json({ data: project });
    } catch (error: unknown) {
      next(error);
    }
  };

  public readonly create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const payload = req.body as CreateProjectDTO;
      const created = this.projectService.create(payload);
      res.status(201).json({ data: created });
    } catch (error: unknown) {
      next(error);
    }
  };

  public readonly updateStatus = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const id = Number(req.params.id);
      const payload = req.body as UpdateProjectStatusDTO;
      const updated = this.projectService.updateStatus(id, payload);
      res.status(200).json({ data: updated });
    } catch (error: unknown) {
      next(error);
    }
  };

  public readonly remove = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const id = Number(req.params.id);
      this.projectService.delete(id);
      res.status(204).send();
    } catch (error: unknown) {
      next(error);
    }
  };
}
