require('dotenv').config(); // Carga variables de entorno si ejecutas el script suelto
const bcrypt = require('bcryptjs');
const { createUser } = require('../models/user.model.js'); 
const pool = require('../config/db_pgsql.js'); 

const seedUsers = [
  {
    username: 'admin_seed',
    email: 'admin@hornetsecurity.com',
    password: 'Password123!',
    role: 'admin'
  },
  {
    username: 'sales_1',
    email: 'sales1@hornetsecurity.com',
    password: 'Password123!',
    role: 'sales'
  },
  {
    username: 'sales_2',
    email: 'sales2@hornetsecurity.com',
    password: 'Password123!',
    role: 'sales'
  },
  {
    username: 'user_seed',
    email: 'user1@hornetsecurity.com',
    password: 'Password123!',
    role: 'user'
  }
];

async function runSeed() {
  try {
    for (const user of seedUsers) {
      try {
        const saltPassword = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(user.password, saltPassword);

        await createUser(user.username, user.email, hashedPassword, user.role)
        console.log(`Usuario creado: ${user.email} (${user.role})`);

      } catch (err) {
        // 23505 es el código de error de PostgreSQL para violación de UNIQUE (duplicado)
        if (err.code === '23505') {
          console.log(`Usuario ya existía, se omite: ${user.email}`);
        } else {
          throw err;
        }
      }
    }
    console.log('Seed completado.');
  } catch (error) {
    console.error('Error ejecutando el seed:', error);
    process.exitCode = 1;
  } finally {

    if (pool && typeof pool.end === 'function') await pool.end();
  }
}
runSeed();