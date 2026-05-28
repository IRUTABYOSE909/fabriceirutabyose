const { getPool } = require("../config/database");

async function findByUsername(username) {
  const [rows] = await getPool().execute("SELECT id, username, password FROM Users WHERE username = ?", [username]);
  return rows[0] || null;
}

module.exports = {
  findByUsername
};
