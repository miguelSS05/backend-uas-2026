# Práctica 3.5 — Clon de `ls` en TypeScript (ESM)

Herramienta CLI modular escrita en TypeScript estricto (`strict: true`) sobre Node.js ESM que consulta metadatos de archivos en paralelo mediante `node:fs/promises` y `Promise.all()`, manejando enlaces simbólicos rotos, archivos bloqueados o accesos denegados sin interrumpir el listado completo.

## Estructura del proyecto

```text
practica_3_5_soto_miguel/
├── src/
│   ├── types/
│   │   └── file-info.interface.ts   # Contratos estrictos IFileInfo e ICliOptions
│   ├── utils/
│   │   └── formatters.ts            # Formateo de bytes y permisos POSIX
│   └── cli.ts                       # Punto de entrada CLI ejecutable
├── dist/                            # Artefactos JavaScript transpilados (ESM)
├── package.json
└── tsconfig.json
```

## Compilación y ejecución

```bash
# Instalar dependencias de desarrollo
npm install

# Transpilar TypeScript a dist/
npm run build

# Ejecutar el CLI
node dist/cli.js [ruta]
node dist/cli.js . --all --sort=size
node dist/cli.js --help
```

## Control de versiones y Release (`v1.1.0-ls-clone-ts`)

```bash
git init
git add .
git commit -m "feat: implementar ls-clone-ts modular en TypeScript estricto"
git tag -a v1.1.0-ls-clone-ts -m "Release v1.1.0-ls-clone-ts"
git push -u origin main
git push origin v1.1.0-ls-clone-ts
```
