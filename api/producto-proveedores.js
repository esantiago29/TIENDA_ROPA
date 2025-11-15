// Archivo: /api/productos-proveedores.js
// Maneja la relación N:N entre Producto y Proveedor
const pool = require('./_db');

export default async function handler(req, res) {
  
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { return res.status(200).end(); }

  try {
    switch (req.method) {
      
      // (R)EAD: Obtener información de la relación
      case 'GET':
        // Opción 1: Obtener todos los proveedores de un producto
        if (req.query.producto_id) {
          const { rows } = await pool.query(`
            SELECT p.id_proveedor, p.nombre, p.contacto, pp.es_principal
            FROM Proveedor p
            JOIN Producto_Proveedor pp ON p.id_proveedor = pp.id_proveedor
            WHERE pp.id_producto = $1
          `, [req.query.producto_id]);
          return res.status(200).json(rows);
        }
        // Opción 2: Obtener todos los productos de un proveedor
        if (req.query.proveedor_id) {
          const { rows } = await pool.query(`
            SELECT p.id_producto, p.nombre, p.precio_costo, pp.es_principal
            FROM Producto p
            JOIN Producto_Proveedor pp ON p.id_producto = pp.id_producto
            WHERE pp.id_proveedor = $1
          `, [req.query.proveedor_id]);
          return res.status(200).json(rows);
        }
        return res.status(400).json({ error: 'Se requiere producto_id o proveedor_id' });

      // (C)REATE: Asignar un proveedor a un producto
      case 'POST':
        const { id_producto, id_proveedor, es_principal } = req.body;
        
        const { rows: newLink } = await pool.query(
          'INSERT INTO Producto_Proveedor (id_producto, id_proveedor, es_principal) VALUES ($1, $2, $3) RETURNING *',
          [id_producto, id_proveedor, es_principal || false]
        );
        return res.status(201).json(newLink[0]);

      // (U)PDATE: Cambiar si un proveedor es el 'principal'
      case 'PUT':
        const { id_producto: uProd, id_proveedor: uProv, es_principal: uPrincipal } = req.body;
        
        const { rows: updatedLink } = await pool.query(
          'UPDATE Producto_Proveedor SET es_principal = $1 WHERE id_producto = $2 AND id_proveedor = $3 RETURNING *',
          [uPrincipal, uProd, uProv]
        );
        return res.status(200).json(updatedLink[0]);
      
      // (D)ELETE: Desasignar un proveedor de un producto
      case 'DELETE':
        const { id_producto: delProd, id_proveedor: delProv } = req.body;
        
        await pool.query(
          'DELETE FROM Producto_Proveedor WHERE id_producto = $1 AND id_proveedor = $2',
          [delProd, delProv]
        );
        return res.status(200).json({ message: 'Relación eliminada' });
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }
  } catch (error) {
    console.error('Error en /api/productos-proveedores:', error);
    if (error.code === '23505') { 
      return res.status(409).json({ error: 'Conflicto: Esta relación ya existe.' });
    }
    return res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
}