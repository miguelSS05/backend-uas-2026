import 'dotenv/config';
import { app } from './app.js';

const PORT = Number(process.env.PORT ?? 3000);

app.listen(PORT, () => {
  console.log(`[PMS Server] API escuchando en       http://localhost:${PORT}/api/v1`);
  console.log(`[PMS Server] Swagger UI en vivo en   http://localhost:${PORT}/api/docs`);
  console.log(`[PMS Server] OpenAPI JSON crudo en   http://localhost:${PORT}/api/docs.json`);
});
