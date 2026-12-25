import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Role } from '../components/users/role.entity.js';
import { User } from '../components/users/user.entity.js';
import { Project } from '../components/projects/project.entity.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'pms_admin',
  password: process.env.DB_PASSWORD ?? 'pms_secret_2026',
  database: process.env.DB_DATABASE ?? 'pms_uas_db',
  synchronize: true,
  logging: ['error', 'warn'],
  entities: [Role, User, Project],
});
