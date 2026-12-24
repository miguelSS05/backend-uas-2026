/** Contratos de datos inmutables (readonly) para el dominio de Proyectos */
export type ProjectStatus = 'planned' | 'in_progress' | 'completed';

export interface ProjectDTO {
  readonly id: number;
  readonly title: string;
  readonly description: string;
  readonly budget: number;
  readonly status: ProjectStatus;
  readonly createdAt: string;
}

export interface CreateProjectDTO {
  readonly title: string;
  readonly description?: string;
  readonly budget: number;
}

export interface UpdateProjectStatusDTO {
  readonly status: ProjectStatus;
}
