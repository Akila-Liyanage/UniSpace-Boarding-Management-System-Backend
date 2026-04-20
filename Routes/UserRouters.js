const express = require("express");
const router = express.Router();

const User=require('../Models/UserModel');

const UserController = require("../Controlles/UserControllers")  

router.get("/", UserController.getAllUsers);
router.post("/register", UserController.addUsers);
router.post("/", UserController.addUsers);
router.post("/login", UserController.loginUser);
router.post("/google", UserController.googleLoginUser);
router.get("/:id", UserController.getById);
router.put("/:id", UserController.updateUser); 
router.delete("/:id", UserController.deleteUser);
module.exports = router;
