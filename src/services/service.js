const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const model = require("../models/models");
const AppError = require("../errors/AppError");

async function register(name, email, password) {
  const user = await model.getUserByEmail(email);
  if (user) {
    throw new AppError("Cet email est deja utilise", 409);
  }
  const passwordHash = await bcrypt.hash(password, 12);

  const result = await model.createUser(name, email, passwordHash);
  return result;
}

function createToken(id) {
  const token = jwt.sign(
    {
      ID: id,
    },
    process.env.JWT_SECRET,
    {
      subject: String(id),
      expiresIn: "1h",
    },
  );

  return token;
}

async function login(email, password) {
  const user = await model.getUserByEmail(email);
  if (!user) {
    throw new AppError("Identifiants invalides", 401);
  }

  const correctPassword = await bcrypt.compare(password, user.password_hash);
  if (!correctPassword) {
    throw new AppError("Mot de passe incorrect", 401);
  }
  const token = createToken(user.id);
  return token;
}

async function createContact(first_name, last_name, phone, email, user_id) {
  const contact = await model.getContactByPhoneAndId(phone, user_id);
  if (contact) {
    throw new AppError("Ce contact existe deja", 409);
  }
  const result = await model.createContact(
    first_name,
    last_name,
    phone,
    email,
    user_id,
  );
  return result;
}

async function getContact(user_id, filters) {
  const rows = await model.findContacts(user_id, filters);
  if (filters.id !== undefined && rows.length === 0) {
    throw new AppError("Impossible de trouver le contact", 404);
  }
  return rows;
}

async function patchContact(user_id, contactId, data) {
  const rows = await model.findContacts(user_id, { id: contactId });
  if (rows.length === 0) {
    throw new AppError("Impossible de trouver le contact", 404);
  }

  const current = rows[0];

  if (data.phone && data.phone !== current.phone) {
    const existingPhone = await model.findContacts(user_id, {
      phone: data.phone,
    });
    const conflict = existingPhone.some((c) => c.id !== contactId);
    if (conflict) {
      throw new AppError("Ce contact existe deja", 409);
    }
  }

  const nextFirst =
    data.first_name !== undefined ? data.first_name : current.first_name;
  const nextLast =
    data.last_name !== undefined ? data.last_name : current.last_name;
  if (!nextFirst && !nextLast) {
    throw new AppError("Nom ou prenom obligatoire", 400);
  }

  await model.updateContactById(user_id, contactId, data);

  const updated = await model.findContacts(user_id, { id: contactId });
  return updated[0];
}

async function deleteContact(user_id, contactId) {
  const rows = await model.findContacts(user_id, { id: contactId });
  if (rows.length === 0) {
    throw new AppError("Impossible de trouver le contact", 404);
  }

  await model.deleteContactById(user_id, contactId);
  return { deletedID: contactId };
}
module.exports = {
  register,
  createToken,
  login,
  createContact,
  getContact,
  patchContact,
  deleteContact,
};
