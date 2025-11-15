// Archivo: /api/tiendas.js
const pool = require('./_db');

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
      
      // (R)EAD: Obtener tiendas
      case 'GET':
        if (req.query.id) {
          const { rows } = await pool.query('SELECT * FROM Tienda WHERE id_tienda = $1', [req.query.id]);
          return res.status(200).json(rows[0] || null);
        } else {
          const { rows } = await pool.query('SELECT * FROM Tienda ORDER BY direccion');
          return res.status(200).json(rows);
        }

      // (C)REATE: Crear una nueva tienda
      case 'POST':
        const { administrador, direccion, telefono } = req.body;
        if (!direccion) return res.status(400).json({ error: 'La dirección es requerida' });

        const { rows: newStore } = await pool.query(
          'INSERT INTO Tienda (administrador, direccion, telefono) VALUES ($1, $2, $3) RETURNING *',
          [administrador, direccion, telefono]
        );
        return res.status(201).json(newStore[0]);

      // (U)PDATE: Actualizar una tienda
      case 'PUT':
        const { id_tienda, administrador: uAdmin, direccion: uDir, telefono: uTel } = req.body;
        if (!id_tienda) return res.status(400).json({ error: 'id_tienda es requerido' });

        const { rows: updatedStore } = await pool.query(
          'UPDATE Tienda SET administrador = $1, direccion = $2, telefono = $3 WHERE id_tienda = $4 RETURNING *',
          [uAdmin, uDir, uTel, id_tienda]
        );
        return res.status(200).json(updatedStore[0]);
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }

  } catch (error) {
    console.error('Error en /api/tiendas:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}