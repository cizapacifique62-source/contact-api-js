const { z, email } = require("zod");

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom est obligatoire")
    .max(100, "Le nom est trop long"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adresse email invalide")
    .max(150, "Adresse email trop long"),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caracteres")
    .max(128, "Le mot de passe est trop long"),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adresse email invalide")
    .max(150, "Adresse email trop long"),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caracteres")
    .max(128, "Le mot de passe est trop long"),
});

const emptyToNull = (val) => {
  if (typeof val !== "string") return val;
  const trimmed = val.trim();
  return trimmed === "" ? null : trimmed;
};

const emptyToUndefined = (val) => {
  if (typeof val !== "string") return val;
  const trimmed = val.trim();
  return trimmed === "" ? undefined : trimmed;
};

const optionalID = z.preprocess((val) => {
  if (val === undefined || val === null || val === "") return undefined;
  const n = Number(val);
  return Number.isInteger(n) && n > 0 ? n : val;
}, z.number().int().positive().optional());

const contactQuerySchema = z.object({
  id: optionalID,
  phone: z.preprocess(emptyToUndefined, z.string().optional()),
  first_name: z.preprocess(emptyToUndefined, z.string().optional()),
  last_name: z.preprocess(emptyToUndefined, z.string().optional()),
  sort: z.enum(["id", "first_name", "last_name", "phone"]).default("id"),
  dir: z.enum(["asc", "desc"]).default("asc"),
});
const optionalText = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .optional()
  .default(null);
const createContactSchema = z
  .object({
    first_name: optionalText,
    last_name: optionalText,
    phone: z
      .string({ required_error: "Le numero est obligatoire" })
      .trim()
      .min(6, "Le numero est trop court")
      .max(20, "Le numero est trop long")
      .regex(/^[+\d\s().-]+$/, "Format de numero invalide"),
    email: z.preprocess(
      emptyToNull,
      z.string().email("Email invalide").nullable().optional(),
    ),
  })
  .refine((data) => Boolean(data.first_name || data.last_name), {
    message: "Le prenom ou le nom est obligatoire",
    path: ["first_name"],
  });

const patchContactSchema = z
  .object({
    first_name: z.preprocess(
      emptyToNull,
      z.string().min(1).nullable().optional(),
    ),
    last_name: z.preprocess(
      emptyToNull,
      z.string().min(1).nullable().optional(),
    ),
    phone: z.string().trim().min(5).optional(),
    email: z.preprocess(emptyToNull, z.string().email().nullable().optional()),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Au moins un champ doit etre fourni",
  });
module.exports = {
  registerSchema,
  loginSchema,
  createContactSchema,
  contactQuerySchema,
  patchContactSchema,
};
