const CODIGO_REGEX = /^EST\d{5}$/;
const ESTADOS_VALIDOS = ['presente', 'ausente', 'justificada'];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function formatDateLocal(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseAndNormalizeDate(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return { valid: false, message: 'La fecha es obligatoria' };
  }

  const raw = value.trim();
  let parsed;

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    parsed = new Date(`${raw}T00:00:00`);
  } else {
    parsed = new Date(raw);
  }

  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, message: 'La fecha no es valida' };
  }

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const parsedStart = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());

  if (parsedStart > todayStart) {
    return { valid: false, message: 'La fecha no puede ser futura' };
  }

  return { valid: true, value: formatDateLocal(parsedStart) };
}

function validateCodigoEstudiante(codigo) {
  if (!isNonEmptyString(codigo)) {
    return { valid: false, message: 'El codigo es obligatorio' };
  }

  if (!CODIGO_REGEX.test(codigo.trim())) {
    return { valid: false, message: 'El codigo debe tener el formato EST seguido de 5 digitos (ejemplo: EST00123)' };
  }

  return { valid: true, value: codigo.trim() };
}

function validateEstadoAsistencia(estado) {
  if (!isNonEmptyString(estado)) {
    return { valid: false, message: 'El estado es obligatorio' };
  }

  const estadoNormalizado = estado.trim().toLowerCase();

  if (!ESTADOS_VALIDOS.includes(estadoNormalizado)) {
    return { valid: false, message: 'El estado solo puede ser presente, ausente o justificada' };
  }

  return { valid: true, value: estadoNormalizado };
}

module.exports = {
  isNonEmptyString,
  parseAndNormalizeDate,
  validateCodigoEstudiante,
  validateEstadoAsistencia
};
