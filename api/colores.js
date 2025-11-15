// Archivo: /api/colores.js
const pool = require('./_db'); // Importamos nuestro pool de conexión

export default async function handler(req, res) {
  
  // Configuración de CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    switch (req.method) {
      
      // (R)EAD: Obtener colores
      case 'GET':
        if (req.query.id) { // Buscar por ID
          const { rows } = await pool.query('SELECT * FROM Color WHERE id_color = $1', [req.query.id]);
          return res.status(200).json(rows[0] || null);
        } else { // Obtener todos
          const { rows } = await pool.query('SELECT * FROM Color ORDER BY nombre');
          return res.status(200).json(rows);
        }

      // (C)REATE: Crear un nuevo color
      case 'POST':
        const { nombre } = req.body;
        if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });

        const { rows: newColor } = await pool.query(
          'INSERT INTO Color (nombre) VALUES ($1) RETURNING *',
          [nombre]
        );
        return res.status(201).json(newColor[0]);

      // (U)PDATE: Actualizar un color
      case 'PUT':
        const { id_color, nombre: uNombre } = req.body;
        if (!id_color) return res.status(400).json({ error: 'id_color es requerido' });

        const { rows: updatedColor } = await pool.query(
          'UPDATE Color SET nombre = $1 WHERE id_color = $2 RETURNING *',
          [uNombre, id_color]
        );
        return res.status(200).json(updatedColor[0]);
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }

  } catch (error) {
    console.error('Error en /api/colores:', error);
    if (error.code === '23505') { // Error de "Unique constraint"
      return res.status(409).json({ error: 'Conflicto: El color ya existe.' });
    }
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}