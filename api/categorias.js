// Archivo: /api/categorias.js
const pool = require('./_db'); // Importamos nuestro pool de conexión

export default async function handler(req, res) {
  
  // Configuración de CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    switch (req.method) {
      
      // (R)EAD: Obtener todas las categorías
      case 'GET':
        const { rows } = await pool.query('SELECT * FROM Categoria ORDER BY nombre');
        return res.status(200).json(rows);

      // (C)REATE: Crear una nueva categoría
      case 'POST':
        const { nombre } = req.body;
        if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });
        
        const { rows: newCategory } = await pool.query(
          'INSERT INTO Categoria (nombre) VALUES ($1) RETURNING *',
          [nombre]
        );
        return res.status(201).json(newCategory[0]);

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }

  } catch (error) {
    console.error('Error en /api/categorias:', error);
    // Manejo de error específico si la categoría ya existe (Unique constraint)
    if (error.code === '23505') { 
      return res.status(409).json({ error: 'Conflicto: La categoría ya existe.' });
    }
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
