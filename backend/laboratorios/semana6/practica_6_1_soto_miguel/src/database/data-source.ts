import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Role } from '../components/users/role.entity.js';
import { User } from '../components/users/user.entity.js';
import { Project } from '../components/projects/project.entity.js';

/**
 * Instancia central de conexión TypeORM a PostgreSQL (driver pg).
 * NOTA: synchronize: true está habilitado exclusivamente para este entorno
 * de laboratorio; en producción deben utilizarse migraciones versionadas.
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'pms_admin',
  password: process.env.DB_PASSWORD ?? 'pms_secret_2026',
  database: process.env.DB_DATABASE ?? 'pms_uas_db',
  synchronize: true,
  logging: ['schema', 'error', 'warn'],
  entities: [Role, User, Project],
});
