# Práctica 6.1 — Modelado de Entidades TypeORM y PostgreSQL en Docker

Implementación del esquema relacional nuclear del sistema PMS (**Role**, **User** y **Project**) usando **TypeORM**, `reflect-metadata`, **TypeScript estricto (ESM)** y una base de datos **PostgreSQL 16** provisionada mediante **Docker Compose**.

## Estructura del proyecto

```text
practica_6_1_soto_miguel/
├── docker/
│   └── postgres/
│       ├── init/01-extensions.sql              # Habilita extensión uuid-ossp al inicializar el volumen
│       └── verify_schema.sql                   # Consultas SQL de comprobación para DBeaver / pgAdmin
├── src/
│   ├── components/
│   │   ├── users/
│   │   │   ├── role.entity.ts                  # Entidad Role (tabla roles, PK uuid, unique name)
│   │   │   └── user.entity.ts                  # Entidad User (tabla users, FK fk_users_role RESTRICT)
│   │   └── projects/
│   │       └── project.entity.ts               # Entidad Project (tabla projects, FK fk_projects_owner CASCADE)
│   ├── database/
│   │   └── data-source.ts                      # AppDataSource leyendo variables DB_* (synchronize: true)
│   └── main.ts                                 # Inicializa AppDataSource e inspecciona el esquema generado
├── docker-compose.yml                          # Contenedor PostgreSQL 16 Alpine con volumen persistente
├── .env / .env.example
├── package.json
└── tsconfig.json                               # experimentalDecorators + emitDecoratorMetadata
```

## Puesta en marcha

### 1. Levantar PostgreSQL en Docker

```bash
cd semana6/practica_6_1_soto_miguel
docker compose up -d
docker compose ps
```

### 2. Instalar dependencias y sincronizar el esquema con TypeORM

```bash
npm install
npm run dev
```

Al arrancar `npm run dev`, `AppDataSource.initialize()` creará físicamente las tablas `roles`, `users` y `projects` e imprimirá en la terminal las tablas, llaves primarias `uuid`, claves foráneas (`fk_users_role` y `fk_projects_owner`) e índices únicos (`email` y `name`).

### 3. Comprobación en DBeaver o pgAdmin

Crea una nueva conexión **PostgreSQL** con los siguientes datos (definidos en `.env`):

| Parámetro | Valor |
|---|---|
| Host | `127.0.0.1` (o `localhost`) |
| Port | `5432` |
| Database | `pms_uas_db` |
| Username | `pms_admin` |
| Password | `pms_secret_2026` |

Puedes ejecutar las consultas de `docker/postgres/verify_schema.sql` en DBeaver/pgAdmin o inspeccionar visualmente el diagrama ER y la carpeta **Constraints / Indexes** de cada tabla:
- Tablas físicas: `roles`, `users`, `projects`.
- Llaves primarias en formato `uuid`.
- Claves foráneas: `fk_users_role` (`ON DELETE RESTRICT`) y `fk_projects_owner` (`ON DELETE CASCADE`).
- Índices únicos automáticos sobre `users(email)` y `roles(name)`.

### 4. Detener el contenedor Docker

```bash
docker compose down        # Detiene el contenedor conservando los datos
docker compose down -v     # Detiene y borra el volumen para reiniciar desde cero
```
