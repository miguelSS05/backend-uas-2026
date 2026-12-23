// Archivo: benchmark_asincronia.js - Comparativa de latencia en I/O masiva
import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const dirPruebas = path.resolve('./archivos_prueba');
const totalArchivos = 100;

// 1. Enfoque con Callbacks tradicionales (conteo manual de sincronizacion)
function testCallbacks() {
  return new Promise((resolve, reject) => {
    const t0 = performance.now();
    let completados = 0;
    for (let i = 1; i <= totalArchivos; i++) {
      fs.readFile(path.join(dirPruebas, `doc_${i}.txt`), 'utf-8', (err) => {
        if (err) return reject(err);
        completados++;
        if (completados === totalArchivos) {
          resolve(performance.now() - t0);
        }
      });
    }
  });
}

// 2. Enfoque con Promesas nativas y Promise.all
function testPromesas() {
  const t0 = performance.now();
  const promesas = [];
  for (let i = 1; i <= totalArchivos; i++) {
    promesas.push(fsPromises.readFile(path.join(dirPruebas, `doc_${i}.txt`), 'utf-8'));
  }
  return Promise.all(promesas).then(() => performance.now() - t0);
}

// 3. Enfoque con Async/Await y concurrencia con Promise.all
async function testAsyncAwait() {
  const t0 = performance.now();
  const promesas = Array.from({ length: totalArchivos }, (_, idx) =>
    fsPromises.readFile(path.join(dirPruebas, `doc_${idx + 1}.txt`), 'utf-8')
  );
  await Promise.all(promesas);
  return performance.now() - t0;
}

async function ejecutarBenchmark() {
  console.log('=== INICIANDO BENCHMARK DE ASINCRONÍA (100 ARCHIVOS) ===\n');
  const tiempoCb = await testCallbacks();
  console.log(`[1] Callbacks tradicionales: ${tiempoCb.toFixed(3)} ms`);

  const tiempoProm = await testPromesas();
  console.log(`[2] Promesas (Promise.all):  ${tiempoProm.toFixed(3)} ms`);

  const tiempoAsync = await testAsyncAwait();
  console.log(`[3] Async/Await sintáctico:   ${tiempoAsync.toFixed(3)} ms`);
}

ejecutarBenchmark();