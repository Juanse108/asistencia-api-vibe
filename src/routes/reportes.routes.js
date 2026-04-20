const express = require('express');
const { getDb } = require('../data/database');

const router = express.Router();

router.get('/ausentismo', async (req, res, next) => {
  try {
    const db = await getDb();

    const reporte = await db.all(
      `
        SELECT
          e.id,
          e.codigo,
          e.nombre,
          e.programa,
          COUNT(a.id) AS totalAusencias
        FROM asistencias a
        INNER JOIN estudiantes e ON e.id = a.estudiante_id
        WHERE a.estado = 'ausente'
        GROUP BY e.id, e.codigo, e.nombre, e.programa
        ORDER BY totalAusencias DESC, e.nombre ASC
        LIMIT 5
      `
    );

    return res.json({
      top: 5,
      criterio: 'mayor numero de ausencias (estado = ausente)',
      resultados: reporte.map((item) => ({
        ...item,
        totalAusencias: Number(item.totalAusencias)
      }))
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
