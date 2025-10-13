const express = require("express");
const { createRequest, getMyRequests, getRequestById } = require("./RequestController");
const { getManagerPendingRequests, getManagerRejectedRequests, getManagerApprovedRequests, managerApproveOrReject, updateManagerApproval } = require("./ManagerController");
const { getDeptHeadPendingRequests, getDeptHeadRejectedRequests, getDeptHeadApprovedRequests, deptHeadApproveOrReject, updateDeptHeadApproval } = require("./DeptHeadController");
const { getDirectorPendingRequests, getDirectorRejectedRequests, getDirectorApprovedRequests, directorApproveOrReject, updateDirectorApproval } = require("./DirectorController");
const { getAdminPendingRequests, getAdminRejectedRequests, getAdminApprovedRequests, adminApproveOrReject, setAdminCurrentStep } = require("./AdminController");
// const { authenticateUser, authorizeRoles } = require("./authMiddleware");
const router = express.Router();

// Employee
router.post("/", createRequest);
router.get("/my", getMyRequests);
router.get("/:id", getRequestById);

// Manager
router.get("/manager/approved", getManagerApprovedRequests);
router.get("/manager/rejected", getManagerRejectedRequests);
router.get("/manager/pending", getManagerPendingRequests);
router.post("/manager/:id/action",  managerApproveOrReject);
router.put("/manager/managerapproval", updateManagerApproval);

// DeptHead
router.get("/depthead/approved", getDeptHeadApprovedRequests);
router.get("/depthead/rejected", getDeptHeadRejectedRequests);
router.get("/depthead/pending", getDeptHeadPendingRequests);
router.post("/depthead/:id/action", deptHeadApproveOrReject);
router.put("/depthead/deptheadapproval", updateDeptHeadApproval);

// Director
router.get("/director/approved", getDirectorApprovedRequests);
router.get("/director/rejected", getDirectorRejectedRequests);
router.get("/director/pending", getDirectorPendingRequests);
router.post("/director/:id/action",  directorApproveOrReject);
router.put("/director/directorapproval", updateDirectorApproval);


router.get("/admin/approved", getAdminApprovedRequests);
router.get("/admin/rejected", getAdminRejectedRequests);
router.get("/admin/pending", getAdminPendingRequests);
router.post("/admin/:id/action",  adminApproveOrReject);
router.post("/admin/:id/set-step", setAdminCurrentStep);



module.exports = router;

