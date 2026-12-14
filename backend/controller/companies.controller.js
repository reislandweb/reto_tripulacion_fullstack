const { getData } = require("../services/data.service");

async function getCompaniesList(req, res) {
  const data = await getData();

  res.json({ message: "successfully", result: data });
}

module.exports = {
  getCompaniesList,
};
