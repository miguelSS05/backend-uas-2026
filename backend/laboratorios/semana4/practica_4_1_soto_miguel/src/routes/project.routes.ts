import { Router } from 'express';
import { ProjectService } from '@services/project.service.js';
import { ProjectController } from '@controllers/project.controller.js';

export function createProjectRouter(): Router {
  const router = Router();
  const projectService = new ProjectService();
  const projectController = new ProjectController(projectService);

  router.get('/', projectController.getAll);
  router.get('/:id', projectController.getById);
  router.post('/', projectController.create);
  router.patch('/:id/status', projectController.updateStatus);
  router.delete('/:id', projectController.remove);

  return router;
}
