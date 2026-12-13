// LIMPIAR ARCHIVOS DE PRUEBAS LOCALES

const pool = require('../config/db_pgsql.js');
const queries = require('../sql/user.queries.js');

const createUser = async (username, email, password, role='user') => {
    let client, createUser;
    try {
        client = await pool.connect();
        createUser = await client.query(queries.createUser,[ username, email, password, role ])
    } catch (err) {
        throw err;
    } finally {
        client?.release();
    }
    return createUser.rows[0]
}
// const newUser = {
//     username:'ejemploBORRAR',
//     email:'ejemplo2@gmail.com',
//     password: 123456
// }
// createUser(newUser).then(data => console.log(data));

const findUserByEmail = async (email) => {
    let client, searchByEmail;
    try {
        client = await pool.connect();
        searchByEmail = await client.query(queries.findUserByEmail,[ email ])
    } catch (err) {
        throw err;
    } finally {
        client?.release();
    }
    return searchByEmail.rows[0];
}
//  findUserByEmail('ejemplo@gmail.com').then(data=>console.log(data));

const getAllUsers = async () => {
    let client, getAllUsers;
    try {
        client = await pool.connect();
        getAllUsers = await client.query(queries.getAllUsers)
    } catch (err) {
        throw err;
    } finally {
        client?.release();
    }
    return getAllUsers.rows;
}
// getAllUsers().then(data=>console.log(data));


// Actualizamos a traves del email
const updateUserProfile = async (username, password, email) => {
    // const { username, password, email} = entry;
    let client, updateUser
    try {
        client = await pool.connect();
        updateUser = await client.query(queries.updateUserProfile,[ username, password, email ])
    } catch (err) {
        throw err;
    } finally {
        client?.release();
    }
    return updateUser.rows;
}
// const updateUser = {
//     "username":"ejemplo2444",
//     "email":"ejemplo2@gmail.com",
//     "password": 123456
// }
// updateUserProfile(updateUser).then(data=>console.log(data));

const deleteUser = async (email) => {
    let client, deleteUser
    try {
        client = await pool.connect();
        deleteUser = await client.query(queries.deleteUser,[ email ]);

    } catch (err) {
        throw err;
    } finally {
        client?.release();
    }
    return deleteUser.rowCount
}
// deleteUser('ejemplo2@gmail.com').then(data=>console.log(data));

//YUSS
const findUserById = async (id) => {
    let client;

    try {
        client = await pool.connect();

        const result = await client.query(
            queries.findUserById,
            [id]
        );

        return result.rows[0];

    } finally {
        client?.release();
    }
};


module.exports = {
    createUser,
    findUserByEmail,
    getAllUsers,
    updateUserProfile,
    deleteUser,
    findUserById
};