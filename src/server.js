const app = require('./app');
const { initDb } = require('./data/database');

const PORT = 3000;

async function bootstrap() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
    process.exit(1);
  }
}

bootstrap();
