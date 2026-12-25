const services = require("../services/service");
const zod = require("../schemas/schema");
const { email } = require("zod");
const AppError = require("../errors/AppError");

async function registerController(req, res, next) {
  try {
    const donnees = zod.registerSchema.safeParse(req.body);
    if (!donnees.success) {
      return res.status(400).json({
        message: "Donnees invalide",
        error: donnees.error.flatten().fieldErrors,
      });
    }
    const { name, email, password } = donnees.data;
    const result = await services.register(name, email, password);
    if (!result) {
      return next(new AppError("Impossible de creer l'utilisateur", 409));
    }
    const token = services.createToken(result);
    return res.status(201).json({
      user: { id: result, name, email },
      token,
    });
  } catch (err) {
    return next(err);
  }
}

async function loginController(req, res, next) {
  try {
    const donnees = zod.loginSchema.safeParse(req.body);
    if (!donnees.success) {
      return res.status(400).json({
        message: "Donnees invalide",
        errors: donnees.error.flatten().fieldErrors,
      });
    }

    const { email, password } = donnees.data;
    const token = await services.login(email, password);
    return res.status(200).json({ token });
  } catch (err) {
    return next(err);
  }
}

async function createContactController(req, res, next) {
  try {
    const donnees = zod.createContactSchema.safeParse(req.body);
    if (!donnees.success) {
      return res.status(400).json({
        message: "Donnees invalide",
        errors: donnees.error.flatten().fieldErrors,
      });
    }
    const { first_name, last_name, phone, email } = donnees.data;
    const user_id = req.user.id;

    const contactId = await services.createContact(
      first_name,
      last_name,
      phone,
      email,
      user_id,
    );
    return res.status(201).json({
      contact: {
        id: contactId,
        first_name,
        last_name,
        phone,
        email,
      },
    });
  } catch (err) {
    return next(err);
  }
}
async function getContactController(req, res, next) {
  try {
    const donnees = zod.contactQuerySchema.safeParse(req.query);
    if (!donnees.success) {
      return res.status(400).json({
        message: "Donnees invalide",
        errors: donnees.error.flatten().fieldErrors,
      });
    }
    const filters = donnees.data;
    const user_id = req.user.id;

    const result = await services.getContact(user_id, filters);
    return res.status(200).json({ result });
  } catch (err) {
    return next(err);
  }
}

async function patchContactController(req, res, next) {
  try {
    const contactId = Number(req.params.id);
    if (!Number.isInteger(contactId) || contactId <= 0) {
      return next(new AppError("L'id du contact est invalide", 400));
    }
    const user_id = req.user.id;
    const donnees = zod.patchContactSchema.safeParse(req.body);
    if (!donnees.success) {
      return res.status(400).json({
        message: "Donnees invalide",
        errors: donnees.error.flatten().fieldErrors,
      });
    }
    const contact = await services.patchContact(
      user_id,
      contactId,
      donnees.data,
    );

    return res.status(200).json({ contact });
  } catch (err) {
    return next(err);
  }
}

async function deleteContactController(req, res, next) {
  try {
    const contactId = Number(req.params.id);
    if (!Number.isInteger(contactId) || contactId <= 0) {
      return next(new AppError("L'id du contact est invalide", 400));
    }

    const user_id = req.user.id;
    const result = await services.deleteContact(user_id, contactId);

    return res.status(200).json({ message: "Contact supprime", ...result });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  registerController,
  loginController,
  createContactController,
  getContactController,
  patchContactController,
  deleteContactController,
};
