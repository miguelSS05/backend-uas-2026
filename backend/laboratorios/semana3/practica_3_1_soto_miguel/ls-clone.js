#!/usr/bin/env node
// Archivo: laboratorios/semana3-cli/ls-clone.js
// Herramienta CLI con recuperacion paralela concurrente mediante Promise.all
import fs from 'node:fs/promises';
import path from 'node:path';

// 1. Obtener la ruta objetivo desde argumentos CLI o adoptar process.cwd()
const argumentoRuta = process.argv[2];
const rutaObjetivo = argumentoRuta ? path.resolve(argumentoRuta) : process.cwd();

async function listarDirectorio(ruta) {
  try {
    // 2. Lectura asincronica no bloqueante de los nombres del directorio
    const entradas = await fs.readdir(ruta);

    console.log(`\nDirectorio inspeccionado: ${ruta}\n`);
    console.log('TIPO  TAMAÑO (B)       MODIFICADO            NOMBRE');
    console.log('------------------------------------------------------------');

    // 3. Creacion del arreglo de promesas de metadatos (ejecucion concurrente)
    const promesasMetadatos = entradas.map(async (nombreEntrada) => {
      const rutaCompleta = path.join(ruta, nombreEntrada);
      try {
        const stats = await fs.stat(rutaCompleta);
        const esDirectorio = stats.isDirectory();
        const tipo = esDirectorio ? 'd' : '-';
        const tamano = stats.size.toString().padStart(12, ' ');
        const fechaModificacion = stats.mtime.toISOString().split('T')[0];

        return `${tipo}     ${tamano}       ${fechaModificacion}    ${nombreEntrada}`;
      } catch (errStat) {
        return `?     [Sin permiso]    -----          ${nombreEntrada}`;
      }
    });

    // 4. Resolucion paralela de todas las operaciones de I/O en disco
    const resultados = await Promise.all(promesasMetadatos);
    resultados.forEach((linea) => console.log(linea));

    console.log(`\nTotal de elementos procesados: ${resultados.length}\n`);
  } catch (error) {
    console.error(`[Error CLI] No se pudo acceder al directorio: ${error.message}`);
    process.exit(1);
  }
}

listarDirectorio(rutaObjetivo);