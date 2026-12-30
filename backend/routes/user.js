import express from "express";
import {
  login,
  register,
  deleteUser,
  logout,
  updateProfile,
} from "../controllers/authController.js";
import { verifyToken } from "../utils/verifyToken.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.put("/me", verifyToken, updateProfile);
router.delete("/:id", verifyToken, deleteUser);

export default router;
