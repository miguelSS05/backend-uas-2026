// Archivo: laboratorios/semana2-streams/lectura_bloque.js
// Demostracion del consumo ineficiente de memoria cargando el archivo completo
import fs from 'node:fs/promises';
import path from 'node:path';

const rutaArchivo = path.resolve('datos_masivos.txt');

async function ejecutarLecturaBloque() {
  const memoriaInicial = process.memoryUsage().rss / 1024 / 1024;
  console.log(`Memoria RSS inicial: ${memoriaInicial.toFixed(2)} MB`);

  console.time('Tiempo con readFile');
  // Carga todo el archivo de ~50 MB en un solo buffer continuo en RAM
  const bufferDatos = await fs.readFile(rutaArchivo);
  console.timeEnd('Tiempo con readFile');

  const memoriaFinal = process.memoryUsage().rss / 1024 / 1024;
  console.log(`Memoria RSS pico alcanzada: ${memoriaFinal.toFixed(2)} MB`);
  console.log(`Bytes totales leidos en buffer: ${bufferDatos.length}`);
}

ejecutarLecturaBloque();