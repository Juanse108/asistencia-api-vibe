const express = require('express');
const estudiantesRouter = require('./routes/estudiantes.routes');
const asistenciasRouter = require('./routes/asistencias.routes');
const reportesRouter = require('./routes/reportes.routes');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    mensaje: 'API REST de Gestión de Asistencia Estudiantil',
    version: '1.0.0',
    endpoints: {
      estudiantes: {
        'POST /api/estudiantes': 'Crear un estudiante',
        'GET /api/estudiantes': 'Listar todos los estudiantes',
        'GET /api/estudiantes/:id': 'Obtener un estudiante por ID'
      },
      asistencias: {
        'POST /api/asistencias': 'Registrar una asistencia',
        'GET /api/asistencias/estudiante/:id': 'Listar asistencias de un estudiante'
      },
      reportes: {
        'GET /api/reportes/ausentismo': 'Top 5 estudiantes con más ausencias'
      }
    }
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/estudiantes', estudiantesRouter);
app.use('/api/asistencias', asistenciasRouter);
app.use('/api/reportes', reportesRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
