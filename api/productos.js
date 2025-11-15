// Archivo: /api/productos.js
// Este endpoint maneja todo el CRUD de la tabla 'Producto'

// 1. Importamos nuestro pool de conexión
const pool = require('./_db.js'); 

// 2. Esta es la función principal que Vercel ejecutará
export default async function handler(req, res) {
  
  // 3. Configuración de CORS (MUY IMPORTANTE)
  // Permite que tu futura página web (frontend) llame a esta API
  res.setHeader('Access-Control-Allow-Origin', '*'); // En producción, cambia '*' por tu dominio
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 4. Manejador para la petición "OPTIONS" de CORS
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 5. El corazón de la API: manejar los métodos
  try {
    switch (req.method) {
      
      // CASO: LEER (GET)
      case 'GET':
        // Si la URL es /api/productos?id=1, busca un producto
        if (req.query.id) {
          const { rows } = await pool.query('SELECT * FROM Producto WHERE id_producto = $1', [req.query.id]);
          return res.status(200).json(rows[0] || null);
        } else {
          // Si la URL es /api/productos, busca todos
          const { rows } = await pool.query('SELECT * FROM Producto WHERE activo = TRUE ORDER BY nombre');
          return res.status(200).json(rows);
        }

      // CASO: CREAR (POST)
      case 'POST':
        const { nombre, precio_costo, precio_venta, stock, stock_minimo, id_categoria } = req.body;
        const query = `
          INSERT INTO Producto (nombre, precio_costo, precio_venta, stock, stock_minimo, id_categoria, activo)
          VALUES ($1, $2, $3, $4, $5, $6, TRUE)
          RETURNING *;
        `;
        const values = [nombre, precio_costo, precio_venta, stock, stock_minimo, id_categoria];
        const { rows: newProduct } = await pool.query(query, values);
        return res.status(201).json(newProduct[0]); // 201 = Creado

      // CASO: ACTUALIZAR (PUT)
      case 'PUT':
        const { id_producto, nombre: uNombre, precio_venta: uVenta, stock: uStock } = req.body;
        if (!id_producto) return res.status(400).json({ error: 'id_producto es requerido' });
        
        const updateQuery = `
          UPDATE Producto SET nombre = $1, precio_venta = $2, stock = $3
          WHERE id_producto = $4 RETURNING *;
        `;
        const updateValues = [uNombre, uVenta, uStock, id_producto];
        const { rows: updatedProduct } = await pool.query(updateQuery, updateValues);
        return res.status(200).json(updatedProduct[0]);

      // CASO: DESACTIVAR (DELETE) - (Usamos PUT/DELETE, pero la lógica es DESACTIVAR)
      case 'DELETE':
        const { id_producto: delId } = req.body; // Recibimos el ID desde el cuerpo
        if (!delId) return res.status(400).json({ error: 'id_producto es requerido' });

        const deleteQuery = 'UPDATE Producto SET activo = FALSE WHERE id_producto = $1 RETURNING *;';
        const { rows: deactivatedProduct } = await pool.query(deleteQuery, [delId]);
        return res.status(200).json(deactivatedProduct[0]);

      // OTRO CASO: Método no permitido
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }

  } catch (error) {
    // 6. Manejo de errores
    console.error('Error en /api/productos:', error);
    return res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
}