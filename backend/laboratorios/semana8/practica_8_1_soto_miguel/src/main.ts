import 'dotenv/config';
import { ExpressServer } from './server.js';

const server = new ExpressServer();
await server.start();
