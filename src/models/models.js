require("dotenv").config();

const { email, set } = require("zod");
const pool = require("../config/data");

async function testDatabase() {
  const [rows] = await pool.query("SELECT 1 AS result");
  console.log("Connexion reussie", rows);
}

async function getUserByEmail(email) {
  const [rows] = await pool.query(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email],
  );
  return rows[0];
}

async function createUser(name, email, passwordHash) {
  const [result] = await pool.query(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    [name, email, passwordHash],
  );
  return result.insertId;
}

async function getContactByPhoneAndId(phone, user_id) {
  const [rows] = await pool.query(
    "SELECT id, first_name, last_name,phone, email FROM contacts WHERE phone = ? AND user_id = ?",
    [phone, user_id],
  );
  return rows[0] || null;
}

async function createContact(first_name, last_name, phone, email, user_id) {
  const [result] = await pool.query(
    "INSERT INTO contacts (first_name, last_name,phone, email,user_id) VALUES (?,?,?,?,?)",
    [first_name, last_name, phone, email, user_id],
  );
  return result.insertId;
}

async function findContacts(user_id, filters) {
  let sql =
    "SELECT id, first_name, last_name, phone, email FROM contacts WHERE user_id = ?";
  const params = [user_id];

  if (filters.id) {
    sql += " AND id = ?";
    params.push(filters.id);
  }
  if (filters.phone) {
    sql += " AND phone = ?";
    params.push(filters.phone);
  }
  if (filters.first_name) {
    sql += " AND first_name = ?";
    params.push(filters.first_name);
  }
  if (filters.last_name) {
    sql += " AND last_name = ?";
    params.push(filters.last_name);
  }
  const columns = {
    id: "id",
    first_name: "first_name",
    last_name: "last_name",
    phone: "phone",
  };
  const column = columns[filters.sort] || "id";
  const dir = filters.dir === "desc" ? "DESC" : "ASC";

  sql += ` ORDER BY ${column} ${dir}`;

  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function updateContactById(user_id, contactId, data) {
  const sets = [];
  const params = [];

  if (data.first_name !== undefined) {
    sets.push("first_name = ?");
    params.push(data.first_name);
  }
  if (data.last_name !== undefined) {
    sets.push("last_name = ?");
    params.push(data.last_name);
  }
  if (data.phone !== undefined) {
    sets.push("phone = ?");
    params.push(data.phone);
  }
  if (data.email !== undefined) {
    sets.push("email = ?");
    params.push(data.email);
  }

  if (sets.length === 0) return 0;

  const sql = `UPDATE contacts SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`;
  params.push(contactId, user_id);

  const [result] = await pool.execute(sql, params);
  return result.affectedRows;
}

async function deleteContactById(user_id, contactId) {
  const sql = "DELETE FROM contacts WHERE id = ? AND user_id =?";
  const [result] = await pool.execute(sql, [contactId, user_id]);
  return result.affectedRows;
}
module.exports = {
  getUserByEmail,
  createUser,
  getContactByPhoneAndId,
  createContact,
  findContacts,
  updateContactById,
  deleteContactById,
};
