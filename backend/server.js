require("dotenv").config();
const app = require("./app");

const port = process.env.PORT || 3000;

// TODO: conectar a la DB antes de arrancar (config/db.js)

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
