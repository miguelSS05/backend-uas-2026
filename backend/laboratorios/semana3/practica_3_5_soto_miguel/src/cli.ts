#!/usr/bin/env node
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import type { IFileInfo, ICliOptions, SortField } from './types/file-info.interface.js';
import { formatBytes, formatPermissions } from './utils/formatters.js';

interface NodeErrnoError extends Error {
  code?: string;
}

function isNodeErrnoError(error: unknown): error is NodeErrnoError {
  return error instanceof Error && 'code' in error;
}

function describeFsError(error: unknown): string {
  if (isNodeErrnoError(error)) {
    switch (error.code) {
      case 'ENOENT':
        return 'enlace simbólico roto o archivo inexistente (ENOENT)';
      case 'EACCES':
      case 'EPERM':
        return `acceso denegado (${error.code})`;
      case 'EBUSY':
        return 'archivo bloqueado o en uso (EBUSY)';
      default:
        return `${error.code ?? 'ERR'}: ${error.message}`;
    }
  }
  return error instanceof Error ? error.message : String(error);
}

function isValidSortField(value: string): value is SortField {
  return value === 'name' || value === 'size' || value === 'date';
}

function parseCliArgs(argv: readonly string[]): ICliOptions {
  let targetPath = '.';
  let showHidden = false;
  let sortBy: SortField = 'name';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === undefined) continue;

    if (arg === '-h' || arg === '--help') {
      console.log(
        'Uso: ls-clone-ts [ruta] [-a|--all] [--sort=name|size|date]\n' +
        'Opciones:\n' +
        '  -a, --all            Incluye archivos ocultos (que inician con ".")\n' +
        '  -s, --sort <campo>   Ordena por: name (defecto), size o date\n' +
        '  -h, --help           Muestra esta ayuda'
      );
      process.exit(0);
    } else if (arg === '-a' || arg === '--all') {
      showHidden = true;
    } else if (arg.startsWith('--sort=')) {
      const value = arg.slice('--sort='.length);
      if (isValidSortField(value)) {
        sortBy = value;
      } else {
        throw new Error(`Criterio de ordenamiento inválido: "${value}". Use name, size o date.`);
      }
    } else if (arg === '-s' || arg === '--sort') {
      const next = argv[i + 1];
      if (next !== undefined && isValidSortField(next)) {
        sortBy = next;
        i++;
      } else {
        throw new Error('Debe especificar un criterio válido tras --sort: name, size o date.');
      }
    } else if (!arg.startsWith('-')) {
      targetPath = arg;
    }
  }

  return { targetPath, showHidden, sortBy };
}

function sortFileEntries(entries: readonly IFileInfo[], sortBy: SortField): IFileInfo[] {
  return [...entries].sort((a, b) => {
    switch (sortBy) {
      case 'size':
        return b.sizeBytes - a.sizeBytes;
      case 'date':
        return b.modifiedAt.getTime() - a.modifiedAt.getTime();
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });
}

async function inspectEntry(targetDir: string, entryName: string): Promise<IFileInfo | null> {
  const fullPath = path.join(targetDir, entryName);
  try {
    const entryStat = await stat(fullPath);
    return {
      name: entryName,
      isDirectory: entryStat.isDirectory(),
      sizeBytes: entryStat.size,
      formattedSize: formatBytes(entryStat.size),
      modifiedAt: entryStat.mtime,
      permissions: formatPermissions(entryStat.mode),
    };
  } catch (error: unknown) {
    console.warn(`[ADVERTENCIA] Se omitió "${entryName}": ${describeFsError(error)}`);
    return null;
  }
}

export async function listDirectory(options: ICliOptions): Promise<void> {
  const targetDir = path.resolve(options.targetPath);
  const rawEntries = await readdir(targetDir);

  const visibleEntries = options.showHidden
    ? rawEntries
    : rawEntries.filter((name) => !name.startsWith('.'));

  const inspected = await Promise.all(
    visibleEntries.map((entryName) => inspectEntry(targetDir, entryName))
  );

  const validEntries: IFileInfo[] = inspected.filter(
    (entry): entry is IFileInfo => entry !== null
  );

  const sortedEntries = sortFileEntries(validEntries, options.sortBy);

  if (sortedEntries.length === 0) {
    console.log(`Directorio vacío o sin entradas accesibles: ${targetDir}`);
    return;
  }

  console.table(
    sortedEntries.map((f) => ({
      Tipo: f.isDirectory ? 'DIR' : 'FILE',
      Nombre: f.name,
      Tamaño: f.formattedSize,
      Permisos: f.permissions,
      Modificado: f.modifiedAt.toISOString(),
    }))
  );
}

async function main(): Promise<void> {
  const options = parseCliArgs(process.argv.slice(2));
  await listDirectory(options);
}

main().catch((error: unknown) => {
  console.error(`[ERROR] No se pudo listar el directorio: ${describeFsError(error)}`);
  process.exitCode = 1;
});
