import express from "express";
import {
  createEntry,
  deleteEntry,
  getEntries,
  updateEntry,
  getEntry,
} from "../controllers/entryController.js";
import { verifyToken } from "../utils/verifyToken.js";

const router = express.Router();

router.use(verifyToken);

router.post("/", createEntry);
router.put("/:id", updateEntry);
router.delete("/:id", deleteEntry);
router.get("/author/:userId", getEntries);
router.get("/:id", getEntry);

export default router;
