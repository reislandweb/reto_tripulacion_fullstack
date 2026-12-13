const queries = {
    // Consulta para crear un usuario.
    createUser: `
        INSERT INTO users (username, email, password, role) 
        VALUES ($1, $2, $3, $4)
        RETURNING username, email, password, role, users_id
    `,
    // Consulta para buscar un usuario por su correo electrónico.
    findUserByEmail: `
        SELECT * FROM users WHERE email = $1;
    `,

    // Consulta para obtener todos los usuarios registrados.
    getAllUsers: `
        SELECT * FROM users
        ORDER BY created_at DESC;
    `,

    // Consulta para actualizar un usuario.
   updateUserProfile: `
        UPDATE users
        SET 
            username = COALESCE($1, username),
            password = COALESCE($2, password),
            updated_at = NOW()
        WHERE email = $3
        RETURNING users_id, username, email, role;
    `,

    // Consulta para eliminar un usuario.
    deleteUser: `
        DELETE FROM users
        WHERE email = $1
    `,

    
    //YUSS
     findUserById: `
    SELECT users_id, username, email, role
    FROM users
    WHERE users_id = $1
`
};

module.exports = queries;