const morgan = require("morgan");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const { formatUrl } = require("./helpers/formatUrl.js");

// Middlewares

// Rutas del proyecto
const usersRoutes = require("./routes/user.routes.js");

// Seguridad y parseo básico

const app = express();
app.disable("x-powered-by");
app.use(helmet());

app.use(
  cors({
    origin: formatUrl(),
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 2. Logs
app.use(morgan("dev"));

app.use(
  session({
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
  }),
);

// Rutas principales

app.use("/api/user", usersRoutes);

module.exports = app;
