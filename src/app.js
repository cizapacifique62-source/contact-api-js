require("dotenv").config();
const path = require("path");
const express = require("express");
const controller = require("../src/controllers/contoller");
const { errorHandler } = require("../src/middlewares/middleware");
const { authenticate } = require("../src/middlewares/middleware");
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.post("/register", controller.registerController);
app.post("/login", controller.loginController);
app.post("/contacts", authenticate, controller.createContactController);
app.get("/contacts", authenticate, controller.getContactController);
app.patch("/contacts/:id", authenticate, controller.patchContactController);
app.delete("/contacts/:id", authenticate, controller.deleteContactController);
app.use(errorHandler);

app.listen(process.env.PORT || 3000, () => {
  console.log(`Serveur demarre sur le port ${port}`);
});
