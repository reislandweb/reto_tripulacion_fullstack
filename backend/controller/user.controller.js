const users = require('../models/user.model.js');

const postCreateUser = async (req, res) => {
    const { username, email, password } = req.body;
    try {
        // validar a traves de email si user existe
        const existsUser = await users.findUserByEmail(email);
        if(existsUser) return res.status(400).json({ message: 'Ya existe una cuenta asociada a este correo electrónico. ¿Quieres iniciar sesión o recuperar tu contraseña?'})
        else {
            const newUser = await users.createUser( username, email, password);
            return res.status(201).json({ message: `Usuario registrado correctamente`, data: newUser})
        }
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: `Error en el servidor`})
    }
}

const getFindUser = async (req, res) => {
    const { email } = req.query;
    try {
        const data = email? await users.findUserByEmail(email) : await users.getAllUsers()
        return res.status(200).json(data)
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: `Error en el servidor`})
    }
}

const putUpdateUser = async (req, res) => {

    try {

    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: `Error en el servidor`})
    }
}

const removeUser = async (req, res) => {

    try {

    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: `Error en el servidor`})
    }
}

module.exports = {
    postCreateUser,
    getFindUser
}