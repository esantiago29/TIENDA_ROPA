// Archivo: /api/usuarios.js
const pool = require('./_db');
const bcrypt = require('bcryptjs'); // ¡Importamos la librería de hashing!

export default async function handler(req, res) {
  
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { return res.status(200).end(); }

  try {
    switch (req.method) {
      
      // (R)EAD: Obtener todos los usuarios (¡SIN LA CONTRASEÑA!)
      case 'GET':
        const { rows } = await pool.query('SELECT usuario, rol FROM Usuarios ORDER BY usuario');
        return res.status(200).json(rows);

      // (C)REATE: Crear un nuevo usuario
      case 'POST':
        // El frontend envía: { usuario, rol, contrasena }
        const { usuario, rol, contrasena } = req.body;
        if (!usuario || !rol || !contrasena) {
          return res.status(400).json({ error: 'Usuario, rol y contraseña son requeridos' });
        }

        // --- INICIO DE SEGURIDAD ---
        // 1. Generar un 'salt' (aleatoriedad)
        const salt = await bcrypt.genSalt(10);
        // 2. Hashear la contraseña con el salt
        const contrasena_hash = await bcrypt.hash(contrasena, salt);
        // --- FIN DE SEGURIDAD ---

        // 3. Guardar el HASH en la BD, no la contraseña original
        const { rows: newUser } = await pool.query(
          'INSERT INTO Usuarios (usuario, rol, contrasena_hash) VALUES ($1, $2, $3) RETURNING usuario, rol',
          [usuario, rol, contrasena_hash]
        );
        return res.status(201).json(newUser[0]);

      // (U)PDATE: Cambiar el rol de un usuario
      case 'PUT':
        const { usuario: uUsuario, rol: uRol } = req.body;
        if (!uUsuario || !uRol) return res.status(400).json({ error: 'Usuario y rol son requeridos' });
        
        const { rows: updatedUser } = await pool.query(
          'UPDATE Usuarios SET rol = $1 WHERE usuario = $2 RETURNING usuario, rol',
          [uRol, uUsuario]
        );
        return res.status(200).json(updatedUser[0]);
      
      // (D)ELETE: Borrar un usuario
      case 'DELETE':
        const { usuario: delUsuario } = req.body;
        if (!delUsuario) return res.status(400).json({ error: 'Usuario es requerido' });
        
        await pool.query('DELETE FROM Usuarios WHERE usuario = $1', [delUsuario]);
        return res.status(200).json({ message: `Usuario '${delUsuario}' eliminado` });
        
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).end(`Método ${req.method} No Permitido`);
    }
  } catch (error) {
    console.error('Error en /api/usuarios:', error);
    if (error.code === '23505') { 
      return res.status(409).json({ error: 'Conflicto: El usuario ya existe.' });
    }
    return res.status(500).json({ error: 'Error interno del servidor', details: error.message });
  }
}