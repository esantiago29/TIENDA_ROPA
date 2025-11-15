// Archivo: /api/ventas.js

// ... (el código de GET y los headers están arriba) ...

  // --- (C)REATE: Registrar una nueva venta (RF02) ---
  if (req.method === 'POST') {
    
    // ... (aquí recibimos el JSON y calculamos el total) ...

    // -----------------------------------------------------------------
    // PASO 1: PEDIR UNA CONEXIÓN "DEDICADA"
    // No podemos usar el 'pool' normal, porque necesitamos que la misma 
    // conexión haga el BEGIN, los INSERTs y el COMMIT.
    const client = await pool.connect(); 
    // -----------------------------------------------------------------

    try {
      // -----------------------------------------------------------------
      // PASO 2: ABRIR LA "CAJA DE SEGURIDAD"
      await client.query('BEGIN');
      // -----------------------------------------------------------------

      // PASO 3 (Acción A): Insertar el recibo principal
      const ventaQuery = `
        INSERT INTO Venta (id_cliente, id_tienda, usuario_venta, total_venta)
        VALUES ($1, $2, $3, $4)
        RETURNING id_venta;
      `;
      const ventaResult = await client.query(ventaQuery, [id_cliente, id_tienda, usuario_venta, totalVenta]);
      const nuevaVentaId = ventaResult.rows[0].id_venta;

      // PASO 4 (Acción B): Insertar CADA producto de la lista
      for (const prod of productos) {
        const subtotal = prod.cantidad * prod.precio_unitario;
        const detalleQuery = `
          INSERT INTO Detalle_Venta (id_venta, id_producto, cantidad, precio_unitario, subtotal)
          VALUES ($1, $2, $3, $4, $5);
        `;
        // Usamos 'client' para todas las operaciones
        await client.query(detalleQuery, [nuevaVentaId, prod.id_producto, prod.cantidad, prod.precio_unitario, subtotal]);
        
        // (Aquí es donde tu TRIGGER de SQL se dispara automáticamente)
      }
      
      // -----------------------------------------------------------------
      // PASO 5: ¡TODO SALIÓ BIEN! PRESIONAR "COMMIT"
      await client.query('COMMIT');
      // -----------------------------------------------------------------
      
      // Solo ahora los cambios son permanentes y visibles para otros.
      return res.status(201).json({ id_venta: nuevaVentaId, total_venta: totalVenta });

    } catch (error) { 
      // -----------------------------------------------------------------
      // PASO 6 (El "Plan B"): ¡ALGO FALLÓ! PRESIONAR "ROLLBACK"
      // Si CUALQUIERA de las consultas de arriba (el INSERT en Venta o
      // CUALQUIERA de los INSERTs en Detalle_Venta) falla...
      // El código salta a este bloque 'catch'.
      
      await client.query('ROLLBACK');
      
      // El ROLLBACK le dice a la BD: "Cancela el INSERT de Venta 
      // y cancela TODOS los INSERTs de Detalle_Venta que sí se alcanzaron a hacer".
      // Es como si nunca hubiéramos intentado hacer la venta.
      // -----------------------------------------------------------------

      console.error('Error en transacción de venta:', error);
      return res.status(500).json({ error: 'Error al procesar la venta', details: error.message });
    
    } finally {
      // -----------------------------------------------------------------
      // PASO 7: SIEMPRE (haya éxito or error)
      // Devuelve la conexión "dedicada" al pool para que alguien más la use.
      client.release();
      // -----------------------------------------------------------------
    }
  }