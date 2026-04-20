const express = require('express');
const { getDb } = require('../data/database');
const {
  parseAndNormalizeDate,
  validateEstadoAsistencia
} = require('../utils/validators');

const router = express.Router();

function mapEstudiante(row) {
  return {
    id: row.id,
    nombre: row.nombre,
    codigo: row.codigo,
    programa: row.programa,
    creadoEn: row.creado_en
  };
}

function mapAsistencia(row) {
  return {
    id: row.id,
    estudiante: row.estudiante_id,
    fecha: row.fecha,
    estado: row.estado,
    creadoEn: row.creado_en
  };
}

router.post('/', async (req, res, next) => {
  try {
    const { estudiante, fecha, estado } = req.body;
    const estudianteId = Number(estudiante);

    if (!Number.isInteger(estudianteId) || estudianteId <= 0) {
      return res.status(400).json({ error: 'El campo estudiante debe ser un id entero positivo' });
    }

    const fechaValidation = parseAndNormalizeDate(fecha);
    if (!fechaValidation.valid) {
      return res.status(400).json({ error: fechaValidation.message });
    }

    const estadoValidation = validateEstadoAsistencia(estado);
    if (!estadoValidation.valid) {
      return res.status(400).json({ error: estadoValidation.message });
    }

    const db = await getDb();

    const estudianteRow = await db.get('SELECT * FROM estudiantes WHERE id = ?', [estudianteId]);
    if (!estudianteRow) {
      return res.status(404).json({ error: 'El estudiante no existe' });
    }

    const duplicate = await db.get(
      'SELECT id FROM asistencias WHERE estudiante_id = ? AND fecha = ?',
      [estudianteId, fechaValidation.value]
    );

    if (duplicate) {
      return res.status(409).json({
        error: 'Ya existe una asistencia para este estudiante en esa fecha'
      });
    }

    const result = await db.run(
      `
        INSERT INTO asistencias (estudiante_id, fecha, estado)
        VALUES (?, ?, ?)
      `,
      [estudianteId, fechaValidation.value, estadoValidation.value]
    );

    const asistencia = await db.get('SELECT * FROM asistencias WHERE id = ?', [result.lastID]);
    return res.status(201).json(mapAsistencia(asistencia));
  } catch (error) {
    return next(error);
  }
});

router.get('/estudiante/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'El id debe ser un entero positivo' });
    }

    const db = await getDb();
    const estudiante = await db.get('SELECT * FROM estudiantes WHERE id = ?', [id]);

    if (!estudiante) {
      return res.status(404).json({ error: 'Estudiante no encontrado' });
    }

    const rows = await db.all(
      'SELECT * FROM asistencias WHERE estudiante_id = ? ORDER BY fecha ASC, id ASC',
      [id]
    );

    const asistencias = rows.map(mapAsistencia);

    return res.json({
      estudiante: mapEstudiante(estudiante),
      total: asistencias.length,
      asistencias
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
