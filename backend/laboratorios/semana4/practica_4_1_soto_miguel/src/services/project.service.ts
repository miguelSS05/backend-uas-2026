import type {
  CreateProjectDTO,
  ProjectDTO,
  ProjectStatus,
  UpdateProjectStatusDTO,
} from '@dtos/project.dto.js';
import { NotFoundError, ValidationError } from '@services/errors.js';

const VALID_STATUSES: ReadonlySet<ProjectStatus> = new Set([
  'planned',
  'in_progress',
  'completed',
]);

/**
 * Servicio de dominio para gestión de proyectos (100% agnóstico de Express).
 * Aplica reglas de negocio y retorna contratos inmutables (ProjectDTO).
 */
export class ProjectService {
  private readonly store: ProjectDTO[] = [
    {
      id: 1,
      title: 'Arquitectura Backend en Capas UAS',
      description: 'Servicio REST modular con TypeScript estricto y path aliases',
      budget: 25000,
      status: 'in_progress',
      createdAt: new Date().toISOString(),
    },
  ];

  private nextId = 2;

  public findAll(): readonly ProjectDTO[] {
    return this.store.map((project) => ({ ...project }));
  }

  public findById(id: number): ProjectDTO {
    if (!Number.isInteger(id) || id <= 0) {
      throw new ValidationError('El identificador del proyecto debe ser un entero positivo.');
    }

    const found = this.store.find((project) => project.id === id);
    if (!found) {
      throw new NotFoundError('Proyecto', id);
    }

    return { ...found };
  }

  public create(input: CreateProjectDTO): ProjectDTO {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    const description = typeof input.description === 'string' ? input.description.trim() : '';

    if (title.length < 3) {
      throw new ValidationError('El título del proyecto debe contener al menos 3 caracteres.');
    }

    if (typeof input.budget !== 'number' || !Number.isFinite(input.budget) || input.budget <= 0) {
      throw new ValidationError('El presupuesto debe ser un número finito mayor a 0.');
    }

    const created: ProjectDTO = {
      id: this.nextId++,
      title,
      description,
      budget: input.budget,
      status: 'planned',
      createdAt: new Date().toISOString(),
    };

    this.store.push(created);
    return { ...created };
  }

  public updateStatus(id: number, input: UpdateProjectStatusDTO): ProjectDTO {
    if (!VALID_STATUSES.has(input.status)) {
      throw new ValidationError('El estado debe ser: planned, in_progress o completed.');
    }

    const index = this.store.findIndex((project) => project.id === id);
    if (index === -1) {
      throw new NotFoundError('Proyecto', id);
    }

    const current = this.store[index];
    if (!current) {
      throw new NotFoundError('Proyecto', id);
    }

    const updated: ProjectDTO = {
      ...current,
      status: input.status,
    };

    this.store[index] = updated;
    return { ...updated };
  }

  public delete(id: number): void {
    const index = this.store.findIndex((project) => project.id === id);
    if (index === -1) {
      throw new NotFoundError('Proyecto', id);
    }
    this.store.splice(index, 1);
  }
}
