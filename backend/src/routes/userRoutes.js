const express = require("express");

const userController = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const router = express.Router();

// Listar todos os usuários (ADMIN)
router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN"),
  userController.getAllUsers,
);

router.put("/me", authMiddleware, userController.updatePersonalData);

router.put("/me/address", authMiddleware, userController.updateAddress);

router.put("/me/password", authMiddleware, userController.updatePassword);

// Consultar o próprio perfil (usuário autenticado)
router.get("/me", authMiddleware, userController.getUserById);

module.exports = router;
