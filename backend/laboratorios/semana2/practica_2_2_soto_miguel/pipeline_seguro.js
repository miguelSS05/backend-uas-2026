// Archivo: laboratorios/semana2-streams/pipeline_seguro.js
// Procesamiento continuo con Transform Stream, compresion y pipeline tolerante a fallos
import fs from 'node:fs';
import zlib from 'node:zlib';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';

// 1. Transform Stream personalizado para anonimizar datos en tiempo real
class FiltroAnonimizador extends Transform {
  _transform(chunk, encoding, callback) {
    // Reemplaza cadenas sensibles sin bloquear el Event Loop
    const texto = chunk.toString('utf-8');
    const textoAnonimizado = texto.replaceAll('telemetria backend', 'DATOS_PROTEGIDOS');
    this.push(Buffer.from(textoAnonimizado));
    callback();
  }
}

async function procesarConPipeline() {
  const rutaEntrada = path.resolve('datos_masivos.txt');
  const rutaSalida = path.resolve('datos_procesados.txt.gz');

  const memoriaInicial = process.memoryUsage().rss / 1024 / 1024;
  console.log(`Memoria RSS inicial con Streams: ${memoriaInicial.toFixed(2)} MB`);

  console.time('Tiempo con stream.pipeline');

  // 2. Canalizacion con manejo centralizado de errores y destruccion automatica
  await pipeline(
    fs.createReadStream(rutaEntrada),
    new FiltroAnonimizador(),
    zlib.createGzip(),
    fs.createWriteStream(rutaSalida)
  );

  console.timeEnd('Tiempo con stream.pipeline');

  const memoriaFinal = process.memoryUsage().rss / 1024 / 1024;
  console.log(`Memoria RSS final con Streams: ${memoriaFinal.toFixed(2)} MB`);
  console.log('[Confirmado] Archivo comprimido y procesado exitosamente sin picos de RAM.');
}

procesarConPipeline().catch((error) => {
  console.error('[Fallo de canalizacion] Error capturado y descriptores cerrados:', error.message);
});