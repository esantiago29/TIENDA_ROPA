// Archivo: /api/_db.js
// Esta es nuestra utilidad de conexión compartida.

const { Pool } = require('pg');

let pool;

// Usamos un 'if' para evitar crear múltiples conexiones
if (!pool) {
  pool = new Pool({
    connectionString: process.env.POSTGRES_URL, // Esta variable la leerá de Vercel/Railway
    ssl: {
      rejectUnauthorized: false // Requerido para conexiones seguras en la nube
    }
  });
}

// Exportamos el 'pool' para que otros archivos lo usen
module.exports = pool;