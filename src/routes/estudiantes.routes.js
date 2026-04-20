const express = require('express');
const { getDb } = require('../data/database');
const { isNonEmptyString, validateCodigoEstudiante } = require('../utils/validators');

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

router.post('/', async (req, res, next) => {
  try {
    const { nombre, codigo, programa } = req.body;

    if (!isNonEmptyString(nombre)) {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }

    const codigoValidation = validateCodigoEstudiante(codigo);
    if (!codigoValidation.valid) {
      return res.status(400).json({ error: codigoValidation.message });
    }

    const db = await getDb();

    try {
      const result = await db.run(
        `
          INSERT INTO estudiantes (nombre, codigo, programa)
          VALUES (?, ?, ?)
        `,
        [
          nombre.trim(),
          codigoValidation.value.toUpperCase(),
          isNonEmptyString(programa) ? programa.trim() : null
        ]
      );

      const estudiante = await db.get('SELECT * FROM estudiantes WHERE id = ?', [result.lastID]);
      return res.status(201).json(mapEstudiante(estudiante));
    } catch (dbError) {
      if (dbError && dbError.code === 'SQLITE_CONSTRAINT') {
        return res.status(409).json({ error: 'El codigo del estudiante ya existe' });
      }
      throw dbError;
    }
  } catch (error) {
    return next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM estudiantes ORDER BY id ASC');
    return res.json(rows.map(mapEstudiante));
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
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

    return res.json(mapEstudiante(estudiante));
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
