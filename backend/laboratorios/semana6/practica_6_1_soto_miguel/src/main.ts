import 'reflect-metadata';
import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { AppDataSource } from './database/data-source.js';

async function inspectGeneratedSchema(): Promise<void> {
  const tables: Array<{ table_name: string }> = await AppDataSource.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name IN ('roles', 'users', 'projects')
    ORDER BY table_name;
  `);

  const primaryKeys: Array<{ table_name: string; column_name: string; data_type: string }> =
    await AppDataSource.query(`
      SELECT kcu.table_name, kcu.column_name, c.data_type
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
      JOIN information_schema.columns c
        ON c.table_name = kcu.table_name AND c.column_name = kcu.column_name AND c.table_schema = kcu.table_schema
      WHERE tc.constraint_type = 'PRIMARY KEY'
        AND tc.table_schema = 'public'
        AND kcu.table_name IN ('roles', 'users', 'projects')
      ORDER BY kcu.table_name;
    `);

  const foreignKeys: Array<{
    constraint_name: string;
    source_table: string;
    source_column: string;
    target_table: string;
    delete_rule: string;
  }> = await AppDataSource.query(`
    SELECT
      tc.constraint_name,
      tc.table_name AS source_table,
      kcu.column_name AS source_column,
      ccu.table_name AS target_table,
      rc.delete_rule
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON tc.constraint_name = kcu.constraint_name AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage ccu
      ON ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
    JOIN information_schema.referential_constraints rc
      ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_schema = 'public'
    ORDER BY tc.table_name;
  `);

  const indexes: Array<{ tablename: string; indexname: string; indexdef: string }> =
    await AppDataSource.query(`
      SELECT tablename, indexname, indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
        AND tablename IN ('roles', 'users', 'projects')
      ORDER BY tablename, indexname;
    `);

  console.log('\n=== 1. Tablas físicas sincronizadas ===');
  console.table(tables);

  console.log('=== 2. Llaves primarias (UUID) ===');
  console.table(primaryKeys);

  console.log('=== 3. Claves foráneas (fk_users_role y fk_projects_owner) ===');
  console.table(foreignKeys);

  console.log('=== 4. Índices automáticos (PK y campos únicos email, name) ===');
  console.table(indexes);
}

async function bootstrap(): Promise<void> {
  await AppDataSource.initialize();
  console.log(
    `[TypeORM] Conexión establecida con PostgreSQL (${process.env.DB_HOST ?? '127.0.0.1'}:${process.env.DB_PORT ?? '5432'}/${process.env.DB_DATABASE ?? 'pms_uas_db'})`
  );

  await inspectGeneratedSchema();

  const app = express();
  const port = Number(process.env.PORT ?? 3000);

  app.get('/health/db', (_req: Request, res: Response) => {
    res.status(200).json({
      status: AppDataSource.isInitialized ? 'connected' : 'disconnected',
      database: AppDataSource.options.database,
      entities: AppDataSource.entityMetadatas.map((meta) => meta.tableName),
    });
  });

  const server = app.listen(port, '127.0.0.1', () => {
    console.log(`[Server] API de verificación activa en http://127.0.0.1:${port}/health/db`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n[Shutdown] Señal ${signal} recibida. Cerrando servidor y conexión PostgreSQL...`);
    server.close();
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(0);
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
}

bootstrap().catch((error: unknown) => {
  console.error('[FATAL] No se pudo inicializar AppDataSource:', error);
  process.exit(1);
});
