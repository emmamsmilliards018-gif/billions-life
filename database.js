const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "billions-life-data.json");

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
      users: [],
      withdrawals: [],
      transactions: []
    };

    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(initialData, null, 2)
    );

    return initialData;
  }

  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    throw new Error("Impossible de lire les données Billions Life.");
  }
}

function saveData(data) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify(data, null, 2)
  );
}

const data = loadData();

console.log("Base de données Billions Life prête.");

module.exports = {
  data,
  saveData
};
