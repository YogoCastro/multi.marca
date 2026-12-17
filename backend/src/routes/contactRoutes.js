const express = require("express");
const router = express.Router();

const { enviarContato } = require("../controllers/contactController");

router.post("/", enviarContato);

module.exports = router;
