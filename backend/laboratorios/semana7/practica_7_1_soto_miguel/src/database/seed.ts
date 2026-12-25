import 'reflect-metadata';
import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { AppDataSource } from './data-source.js';
import { Role } from '../components/users/role.entity.js';
import { User } from '../components/users/user.entity.js';
import { CipherUtil } from '../utils/cipher.util.js';

export const SEED_ADMIN_EMAIL = 'admin@uas.edu.mx';
export const SEED_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? 'Admin1234!';

/**
 * Siembra de forma idempotente los roles base (ADMIN, USER) y el usuario
 * administrador admin@uas.edu.mx con contraseña hasheada mediante bcrypt (10 rondas).
 */
export async function seedDatabase(): Promise<void> {
  const roleRepo = AppDataSource.getRepository(Role);
  const userRepo = AppDataSource.getRepository(User);

  let adminRole = await roleRepo.findOneBy({ name: 'ADMIN' });
  if (!adminRole) {
    adminRole = await roleRepo.save(
      roleRepo.create({
        name: 'ADMIN',
        description: 'Administrador general del sistema PMS UAS',
      })
    );
  }

  let standardRole = await roleRepo.findOneBy({ name: 'USER' });
  if (!standardRole) {
    standardRole = await roleRepo.save(
      roleRepo.create({
        name: 'USER',
        description: 'Usuario estándar del sistema PMS UAS',
      })
    );
  }

  const existingAdmin = await userRepo.findOneBy({ email: SEED_ADMIN_EMAIL });
  if (!existingAdmin) {
    const hashedPassword = await CipherUtil.hashPassword(SEED_ADMIN_PASSWORD);
    await userRepo.save(
      userRepo.create({
        email: SEED_ADMIN_EMAIL,
        password: hashedPassword,
        firstName: 'Administrador',
        lastName: 'PMS UAS',
        role: adminRole,
      })
    );
    console.log(`[Seed] Usuario administrador sembrado: ${SEED_ADMIN_EMAIL} (rol: ADMIN)`);
  }
}

// Permite ejecutar el seed directamente con `npm run seed`
const isDirectExecution = process.argv[1] === fileURLToPath(import.meta.url);
if (isDirectExecution) {
  AppDataSource.initialize()
    .then(async () => {
      await seedDatabase();
      await AppDataSource.destroy();
      console.log('[Seed] Proceso de sembrado completado correctamente.');
    })
    .catch((err: unknown) => {
      console.error('[Seed] Error al sembrar la base de datos:', err);
      process.exit(1);
    });
}
