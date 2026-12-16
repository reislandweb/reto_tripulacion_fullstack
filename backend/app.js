const morgan = require("morgan");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const { formatUrl } = require("./helpers/formatUrl.js");

// Middlewares
const error404 = require('./middlewares/error404');
const errorHandler = require('./middlewares/errorHandler');

// Rutas del proyecto
const usersRoutes = require("./routes/user.routes.js");
const dataRoutes = require("./routes/data.routes.js");
const salesStatusRoutes = require("./routes/salesStatus.routes.js");
// const companyRoutes = require("./routes/company.routes.js")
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

// Rutas principales

app.use("/api/user", usersRoutes);
app.use("/api/data", dataRoutes);
app.use("/api/sales-status", salesStatusRoutes);
// app.use("/api/company", companyRoutes);

app.use(error404);
app.use(errorHandler);

app.set("trust proxy", 1)

module.exports = app;
