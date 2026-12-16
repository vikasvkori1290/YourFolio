import { app } from './app.js';
import { port, env, origin } from './config/environment.js';

export const server = app.listen(Number(port), env.HOST || '127.0.0.1', () => console.log(origin));
server.on('error', (e) => {
  console.error(e.message);
  process.exitCode = 1;
});
