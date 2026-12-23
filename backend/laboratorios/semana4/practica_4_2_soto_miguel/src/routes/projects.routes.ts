import { Router, type Request, type Response } from 'express';
import {
  createProjectSchema,
  projectParamsSchema,
  projectQuerySchema,
  type CreateProjectDTO,
  type ProjectParamsDTO,
  type ProjectQueryDTO,
} from '../schemas/project.schema.js';
import { validateRequest } from '../middlewares/validate.middleware.js';

interface IProjectRecord extends CreateProjectDTO {
  id: number;
  role: 'USER' | 'ADMIN';
  isAdmin: boolean;
  createdAt: string;
}

const projectsStore: IProjectRecord[] = [
  {
    id: 1,
    title: 'Plataforma PMS UAS 2026',
    description: 'Sistema académico de gestión de proyectos backend',
    budget: 25000,
    role: 'USER',
    isAdmin: false,
    createdAt: new Date().toISOString(),
  },
];

let nextId = 2;

export const projectsRouter = Router();

/**
 * ENDPOINT INSEGURO (Demostración del problema de Type Erasure).
 * Aunque el cuerpo se tipa como CreateProjectDTO en TypeScript, la interfaz
 * desaparece al transpilar a JavaScript y V8 acepta payloads corruptos y
 * propiedades privilegiadas inyectadas (Mass Assignment).
 */
projectsRouter.post('/unsafe', (req: Request, res: Response) => {
  const unsafeBody = req.body as CreateProjectDTO;

  const corruptedRecord = {
    id: nextId++,
    role: 'USER',
    isAdmin: false,
    ...unsafeBody, // Vulnerable a tipos corruptos y a sobrescritura de role/isAdmin
    createdAt: new Date().toISOString(),
  };

  res.status(201).json({
    warning: 'Endpoint SIN validación en tiempo de ejecución (Type Erasure expuesto)',
    runtimeTypesReceived: {
      titleType: typeof (unsafeBody as Record<string, unknown>).title,
      budgetType: typeof (unsafeBody as Record<string, unknown>).budget,
    },
    savedRecord: corruptedRecord,
  });
});

/**
 * ENDPOINT PROTEGIDO: POST /api/v1/projects
 * El middleware fábrica valida req.body con createProjectSchema (.strict())
 * antes de invocar al controlador.
 */
projectsRouter.post(
  '/',
  validateRequest(createProjectSchema, 'body'),
  (req: Request, res: Response) => {
    const validatedBody = req.body as CreateProjectDTO;

    const newProject: IProjectRecord = {
      id: nextId++,
      title: validatedBody.title,
      description: validatedBody.description,
      budget: validatedBody.budget,
      role: 'USER',
      isAdmin: false,
      createdAt: new Date().toISOString(),
    };

    projectsStore.push(newProject);
    res.status(201).json({ data: newProject });
  }
);

/**
 * GET /api/v1/projects — Valida req.query (minBudget, limit) con Zod.
 */
projectsRouter.get(
  '/',
  validateRequest(projectQuerySchema, 'query'),
  (_req: Request, res: Response) => {
    const query = res.locals.validated.query as ProjectQueryDTO;
    const filtered = projectsStore
      .filter((p) => (query.minBudget !== undefined ? p.budget >= query.minBudget : true))
      .slice(0, query.limit);

    res.status(200).json({ count: filtered.length, data: filtered });
  }
);

/**
 * GET /api/v1/projects/:id — Valida req.params (id numérico) con Zod.
 */
projectsRouter.get(
  '/:id',
  validateRequest(projectParamsSchema, 'params'),
  (_req: Request, res: Response) => {
    const params = res.locals.validated.params as ProjectParamsDTO;
    const project = projectsStore.find((p) => p.id === params.id);

    if (!project) {
      res.status(404).type('application/problem+json').json({
        type: 'https://api.pms.uas.edu.mx/errors/project-not-found',
        title: 'Not Found',
        status: 404,
        detail: `No existe un proyecto con el identificador ${params.id}.`,
        instance: `/api/v1/projects/${params.id}`,
      });
      return;
    }

    res.status(200).json({ data: project });
  }
);
