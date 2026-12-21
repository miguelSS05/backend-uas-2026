// Archivo: laboratorios/semana2-streams/generar_datos.js
// Generacion de archivo masivo con control estricto de contrapresion (backpressure)
import fs from 'node:fs';
import path from 'node:path';

const rutaArchivo = path.resolve('datos_masivos.txt');
const flujoEscritura = fs.createWriteStream(rutaArchivo);
const lineasTotales = 500000;
let indiceLinea = 0;

console.log('Iniciando generacion de archivo masivo de prueba (500,000 lineas)...');

function escribir() {
  let puedeContinuar = true;
  while (indiceLinea < lineasTotales && puedeContinuar) {
    const contenido = `Registro ID: ${indiceLinea} | Marca temporal: ${new Date().toISOString()} | Carga util: Simulacion de telemetria backend para evaluacion de buffers.\n`;
    indiceLinea++;

    if (indiceLinea === lineasTotales) {
      flujoEscritura.write(contenido, () => {
        console.log(`[Completado] Archivo generado exitosamente en: ${rutaArchivo}`);
        flujoEscritura.end();
      });
    } else {
      // Si write() devuelve false, el bufer interno alcanzo highWaterMark
      puedeContinuar = flujoEscritura.write(contenido);
    }
  }

  if (indiceLinea < lineasTotales) {
    // Esperar al evento drain para vaciar el bufer y reanudar la escritura
    flujoEscritura.once('drain', escribir);
  }
}

escribir();