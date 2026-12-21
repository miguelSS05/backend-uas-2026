// environment-check.js
import os from 'node:os';

console.log('=== VERIFICACION DE ENTORNO BACKEND (SEMANA 1) ===\n');

// 1. Demostracion de ausencia de APIs de ventana (ReferenceError controlado)
try {
  console.log('Evaluando acceso a window...');
  const ventana = window;
} catch (error) {
  console.log('[OK] window no existe en el backend:', error.name, '-', error.message);
}

try {
  console.log('Evaluando acceso a document...');
  const doc = document;
} catch (error) {
  console.log('[OK] document no existe en el backend:', error.name, '-', error.message);
}

// 2. Metricas del proceso de Node.js y motor V8
console.log('\n--- Subsistemas de Node.js ---');
console.log('Node version:', process.version);
console.log('V8 engine version:', process.versions.v8);
console.log('Plataforma y arquitectura:', `${process.platform} (${process.arch})`);

// 3. Medicion de memoria del Heap
const mem = process.memoryUsage();
console.log('\n--- Consumo de Memoria V8 Heap ---');
console.log(`Heap usado: ${(mem.heapUsed / 1024 / 1024).toFixed(2)} MB`);
console.log(`Heap total: ${(mem.heapTotal / 1024 / 1024).toFixed(2)} MB`);