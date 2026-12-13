const jwt = require('jsonwebtoken');

function userMiddleware(req, res, next) {
    const token = req.cookies?.token;
    if (!token) {
        return res.status(401).json({ message: 'Error: falta el token' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: 'Error con el token' });
        }

        req.user = decoded;
        next();
    });
}

module.exports = userMiddleware;