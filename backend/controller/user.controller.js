require("dotenv").config();
const users = require('../models/user.model.js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// const postCreateUser = async (req, res) => {
//     const { username, email, password } = req.body;
//     try {
//         // validar a traves de email si user existe
//         const existsUser = await users.findUserByEmail(email);
//         if(existsUser) return res.status(400).json({ message: 'Ya existe una cuenta asociada a este correo electrónico'})
//         else {
//             const newUser = await users.createUser( username, email, password);
//             return res.status(201).json({ message: `Usuario registrado correctamente`, data: newUser})
//         }
//     } catch (err) {
//         console.log(err);
//         return res.status(500).json({ error: `Error en el servidor`})
//     }
// }

// const getFindUser = async (req, res) => {
//     const { email } = req.query;
//     try {
//         const data = email? await users.findUserByEmail(email) : await users.getAllUsers()
//         return res.status(200).json(data)
//     } catch (err) {
//         console.log(err);
//         return res.status(500).json({ error: `Error en el servidor`})
//     }
// }

// const putUpdateUser = async (req, res) => {
//     const { username, password, email} = req.body;

//     if(!email) return res.status(400).json({ message: 'Introduce el correo electronico para poder actualizar'});

//     try {
//         const existsUser = await users.findUserByEmail(email);
//         if(!existsUser) return res.status(400).json({ message: 'No se encontro ningun usuario con ese correo electronico'})
//         else {
//             const updateUser = await users.updateUserProfile( username,password,email);
//             return res.status(200).json({ 
//                 message: 'Usuario actualizado correctamente',
//                 data: updateUser, });
//         }
//     } catch (err) {
//         console.log(err);
//         return res.status(500).json({ error: `Error en el servidor`})
//     }
// }

// const removeUser = async (req, res) => {
//     const { email } = req.params;
//     if(!email) {
//         return res.status(400).json({ message: "Introduce correo electronico para borrar ususario de la base de datos"})
//     }
//     try {
//         const existsUser = await users.findUserByEmail(email);
//         if(!existsUser) return res.status(400).json({ message: 'No se encontro ningun usuario con ese correo electronico'})
//         else {
//             const remove = await users.deleteUser(email)
//             return res.status(200).json({ 
//                 message: "Usuario borrado correctamente",
//                 data: remove})
//         }
//     } catch (err) {
//         console.log(err);
//         return res.status(500).json({ error: `Error en el servidor`})
//     }
// }

// const register = async (req, res) => {
//     const { username, email, password } = req.body;
    
//     if (!username || !email || !password) return res.status(400).json({ message: "Todos los campos son obligatorios"});
//     // Solo correos con el dominio de la empresa
//     if (!email.endsWith(process.env.ALLOWED_DOMAIN)) return res.status(403).json({ message: 'Solo se permite correos con el dominio @hornetsecurity.com'})
//     try {
//         const existsUser = await users.findUserByEmail(email);
//         if(existsUser) return res.status(400).json({ message: 'Ya existe una cuenta asociada a este correo electrónico. ¿Quieres iniciar sesión?'});

//         //Proteger contraseña
//         const saltPassword = await bcrypt.genSalt(12);
//         const hashedPassword = await bcrypt.hash(password, saltPassword);

//         const newRegister = await users.createUser( username, email, hashedPassword);
//         const userId = newRegister?.users_id;
//         const userRole = newRegister?.role
//         const token = jwt.sign({ id: userId, role: userRole }, process.env.JWT_SECRET, { expiresIn: '1h'});

//         res.cookie('token', token, cookieOptions)

//         return res.status(201).json({ message: `Usuario registrado correctamente`, data: newRegister})
        
//     } catch (error) {
//     console.error('Error en el registro:', error);
//     return res.status(500).json({ message: 'Error interno en el registro' });
//   }
// }

const login = async (req, res) => {
    const { email, password } = req.body;
    const ALLOWED_ROLES = ['admin', 'sales'];

    if (!email || !password) {
        return res.status(400).json({
            message: 'Todos los campos son obligatorios'
        });
    }

    try {
        const user = await users.findUserByEmail(email);
        const isPasswordValid = user && user.password
            ? await bcrypt.compare(password, user.password)
            : false;

        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Correo electrónico o contraseña incorrectos'
            });
        }

        if (!ALLOWED_ROLES.includes(user.role)) {
            return res.status(403).json({
                error: 'Acceso denegado: se requiere rol de administrador o comercial'
            });
        }

        // Generar JWT
        const token = jwt.sign(
            {
                id: user.users_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1h'
            }
        );

        // Crear cookie HttpOnly
        res.cookie('token', token, cookieOptions);

        return res.status(200).json({
            message: 'Inicio de sesión exitoso',
            data: {
                id: user.users_id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Error en el login:', error);

        return res.status(500).json({
            message: 'Error interno en el login'
        });
    }
};

const isProduction = process.env.NODE_ENV === "production";

const logoutUser = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
        path: '/'
    });

    return res.status(200).json({
        message: "Sesión cerrada correctamente"
    });
};

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: 60 * 60 * 1000
};

const getCurrentUser = async (req, res) => {
    try {
        const user = await users.findUserById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "Usuario no encontrado"
            });
        }

        return res.status(200).json({
            message: "Sesión válida",
            data: {
                id: user.users_id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Error obteniendo usuario:", error);

        return res.status(500).json({
            message: "Error interno del servidor"
        });
    }
};

module.exports = {
    // postCreateUser,
    // getFindUser,
    // putUpdateUser,
    // removeUser,
    // register,
    login,
    logoutUser,
    getCurrentUser
}