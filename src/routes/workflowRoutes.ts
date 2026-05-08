import { Router } from "express";
import {
  createWorkflow,
  runWorkflowById,
  getWorkflows,
  getWorkflowRuns,
  getWorkflowRunDetail,
  getWorkflowById,
  updateWorkflow,
} from "../controllers/workflowController";

import { authMiddleware }
from "../middleware/authMiddleware";

const router = Router();

router.use(authMiddleware);
router.get("/", getWorkflows);
router.get("/runs/all", getWorkflowRuns);
router.get("/runs/:id", getWorkflowRunDetail);
router.get("/:id", getWorkflowById);
router.post("/", createWorkflow);
router.put("/:id", updateWorkflow);
router.post("/:id/run", runWorkflowById);

export default router;