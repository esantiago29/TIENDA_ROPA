// Archivo: /api/materiales.js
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
      
      // (R)EAD: Obtener materiales
      case 'GET':
        if (req.query.id) { // Buscar por ID
          const { rows } = await pool.query('SELECT * FROM Material WHERE id_material = $1', [req.query.id]);
          return res.status(200).json(rows[0] || null);
        } else { // Obtener todos
          const { rows } = await pool.query('SELECT * FROM Material ORDER BY nombre');
          return res.status(200).json(rows);
        }

      // (C)REATE: Crear un nuevo material
      case 'POST':
        const { nombre } = req.body;
        if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });

        const { rows: newMaterial } = await pool.query(
          'INSERT INTO Material (nombre) VALUES ($1) RETURNING *',
          [nombre]
        );
        return res.status(201).json(newMaterial[0]);

      // (U)PDATE: Actualizar un material
      case 'PUT':
        const { id_material, nombre: uNombre } = req.body;
        if (!id_material) return res.status(400).json({ error: 'id_material es requerido' });

        const { rows: updatedMaterial } = await pool.query(
          'UPDATE Material SET nombre = $1 WHERE id_material = $2 RETURNING *',
          [uNombre, id_material]
        );
        return res.status(200).json(updatedMaterial[0]);
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }

  } catch (error) {
    console.error('Error en /api/materiales:', error);
    if (error.code === '23505') { // Error de "Unique constraint"
      return res.status(409).json({ error: 'Conflicto: El material ya existe.' });
    }
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}