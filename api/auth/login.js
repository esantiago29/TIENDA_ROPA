// Archivo: /api/auth/login.js
const pool = require('../_db'); // Subimos un nivel para encontrar _db.js
const bcrypt = require('bcryptjs');

export default async function handler(req, res) {
  
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { return res.status(200).end(); }
  
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end('Método No Permitido');
  }

  // El frontend envía: { usuario, contrasena }
  const { usuario, contrasena } = req.body;
  if (!usuario || !contrasena) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  try {
    // 1. Buscar al usuario en la BD
    const { rows } = await pool.query('SELECT * FROM Usuarios WHERE usuario = $1', [usuario]);
    const user = rows[0];

    if (!user) {
      // Usuario no encontrado
      return res.status(401).json({ error: 'Credenciales inválidas' }); 
    }

    // 2. Comparar la contraseña enviada con el HASH guardado en la BD
    const esValida = await bcrypt.compare(contrasena, user.contrasena_hash);

    if (!esValida) {
      // Contraseña incorrecta
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 3. ¡Éxito! El usuario está autenticado
    // No enviamos la contraseña_hash de vuelta, solo el rol.
    return res.status(200).json({
      message: 'Inicio de sesión exitoso',
      usuario: user.usuario,
      rol: user.rol
    });

  } catch (error) {
    console.error('Error en /api/auth/login:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}