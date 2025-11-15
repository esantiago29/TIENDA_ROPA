// Archivo: /api/proveedores.js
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
      
      // (R)EAD: Obtener proveedores
      case 'GET':
        if (req.query.id) {
          const { rows } = await pool.query('SELECT * FROM Proveedor WHERE id_proveedor = $1', [req.query.id]);
          return res.status(200).json(rows[0] || null);
        } else {
          const { rows } = await pool.query('SELECT * FROM Proveedor ORDER BY nombre');
          return res.status(200).json(rows);
        }

      // (C)REATE: Crear un nuevo proveedor
      case 'POST':
        const { nombre, contacto, telefono, email } = req.body;
        if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });

        const { rows: newProvider } = await pool.query(
          'INSERT INTO Proveedor (nombre, contacto, telefono, email) VALUES ($1, $2, $3, $4) RETURNING *',
          [nombre, contacto, telefono, email]
        );
        return res.status(201).json(newProvider[0]);

      // (U)PDATE: Actualizar un proveedor
      case 'PUT':
        const { id_proveedor, nombre: uNombre, contacto: uContacto, telefono: uTelefono, email: uEmail } = req.body;
        if (!id_proveedor) return res.status(400).json({ error: 'id_proveedor es requerido' });

        const { rows: updatedProvider } = await pool.query(
          'UPDATE Proveedor SET nombre = $1, contacto = $2, telefono = $3, email = $4 WHERE id_proveedor = $5 RETURNING *',
          [uNombre, uContacto, uTelefono, uEmail, id_proveedor]
        );
        return res.status(200).json(updatedProvider[0]);
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }

  } catch (error) {
    console.error('Error en /api/proveedores:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}