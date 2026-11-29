import { Router } from "express";
import {
  createProject,
  listProjects,
  getProjects,
  deleteProjects,
  updateProjectFiles,
  publishProject,
  getPublicProject,
} from "../controllers/Projectcontrollers.js";
import { chat } from "../controllers/Chatcontrollers.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const projectRouter = Router();

// Public route (no auth)
projectRouter.get("/public/:id", getPublicProject);

// Protect all routes below this line
projectRouter.use(authMiddleware);

projectRouter.post("/", createProject);
projectRouter.get("/", listProjects);
projectRouter.get("/:id", getProjects);
projectRouter.delete("/:id", deleteProjects);
projectRouter.put("/:id/files", updateProjectFiles);
projectRouter.post("/:id/publish", publishProject);

// Chat
projectRouter.post("/:id/chat", chat);

export default projectRouter;