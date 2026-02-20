import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();

  // Cloud Run requiere escuchar en el puerto proporcionado por la variable de entorno PORT
  const PORT = Number(process.env.PORT) || 3000;

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Configuración de archivos estáticos para producción
    app.use(express.static(path.join(__dirname, 'dist')));
  }

  // Soporte para aplicaciones Single Page (SPA)
  app.get('*', (req, res) => {
    if (process.env.NODE_ENV !== 'production') {
      res.sendFile(path.join(__dirname, 'index.html'));
    } else {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    }
  });

  // Escuchar en 0.0.0.0 es obligatorio para Cloud Run
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
    🚀 PipoStudio AI listo
    📡 Puerto: ${PORT}
    🌍 Host: 0.0.0.0
    `);
  });
}

startServer();