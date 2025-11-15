// Archivo: /api/clientes.js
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
      
      // (R)EAD: Obtener clientes
      case 'GET':
        // Si hay ID, busca uno solo
        if (req.query.id) {
          const { rows } = await pool.query('SELECT * FROM Cliente WHERE id_cliente = $1', [req.query.id]);
          return res.status(200).json(rows[0] || null);
        } else {
          // Si no, trae todos
          const { rows } = await pool.query('SELECT * FROM Cliente ORDER BY nombre');
          return res.status(200).json(rows);
        }

      // (C)REATE: Crear un nuevo cliente
      case 'POST':
        const { nombre, direccion, telefono } = req.body;
        if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });

        const { rows: newClient } = await pool.query(
          'INSERT INTO Cliente (nombre, direccion, telefono) VALUES ($1, $2, $3) RETURNING *',
          [nombre, direccion, telefono]
        );
        return res.status(201).json(newClient[0]);

      // (U)PDATE: Actualizar un cliente
      case 'PUT':
        const { id_cliente, nombre: uNombre, direccion: uDireccion, telefono: uTelefono } = req.body;
        if (!id_cliente) return res.status(400).json({ error: 'id_cliente es requerido' });

        const { rows: updatedClient } = await pool.query(
          'UPDATE Cliente SET nombre = $1, direccion = $2, telefono = $3 WHERE id_cliente = $4 RETURNING *',
          [uNombre, uDireccion, uTelefono, id_cliente]
        );
        return res.status(200).json(updatedClient[0]);
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }

  } catch (error) {
    console.error('Error en /api/clientes:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}