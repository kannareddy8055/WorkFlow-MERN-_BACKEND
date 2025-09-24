const express = require("express");
const { createRequest, getMyRequests, getRequestById } = require("./RequestController");
const { getManagerPendingRequests, managerApproveOrReject } = require("./ManagerController");
const { getDeptHeadPendingRequests, deptHeadApproveOrReject } = require("./DeptHeadController");
const { getDirectorPendingRequests, directorApproveOrReject } = require("./DirectorController");
// const { authenticateUser, authorizeRoles } = require("./authMiddleware");
const router = express.Router();

// Employee
router.post("/", createRequest);
router.get("/my", getMyRequests);
router.get("/:id", getRequestById);

// Manager
router.get("/manager/pending", getManagerPendingRequests);
router.post("/manager/:id/action",  managerApproveOrReject);

// DeptHead
router.get("/depthead/pending", getDeptHeadPendingRequests);
router.post("/depthead/:id/action", deptHeadApproveOrReject);

// Director
router.get("/director/pending", getDirectorPendingRequests);
router.post("/director/:id/action",  directorApproveOrReject);

module.exports = router;

