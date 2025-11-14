
const RequestsModel = require("./RequestsModel");
const ApprovalChainStepModel = require("./ApprovalChainStepModel");

// Get requests pending for Manager
const getDeptHeadPendingRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Pending",
      currentStep: 2,
      deptHeadApproval: true // 👈 step 1 is for Manager
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getDeptHeadRejectedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Rejected",
      currentStep: 2, // 👈 step 1 is for Manager
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getDeptHeadApprovedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
       $or: [
    { status: "Pending", currentStep: { $gt: 2 }, deptHeadApproval: true },
    { status: "Approved", currentStep: { $gte: 2 }, deptHeadApproval: true }
  ]// 👈 step > 1 means Manager has approved
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// Manager approves or rejects
const deptHeadApproveOrReject = async (req, res) => {
  try {
    const { action, comments } = req.body; // "Approved" | "Rejected"

    const request = await RequestsModel.findById(req.params.id);
    if (!request) return res.status(404).json({ status: "fail", message: "Request not found" });
    request.comments[1] = comments;
    if (action === "Rejected") {
      request.status = "Rejected";
      await request.save();
      return res.status(200).json({ status: "success", message: "Rejected by Dept Head", request });
    }

    // ✅ If approved, move to DeptHead (step 2), keep status pending

    if (request.currentStep === 2 && request.setCurrentStep === request.currentStep) {
      request.status = "Approved"
      request.currentStep = 3;
      await request.save();
      return res.status(200).json({ status: "success", message: "Approved by Dept Head", request });
    } 
    if (request.directorApproval === true) {
      request.currentStep = 3;
    } else if (request.directorApproval === false) {
      request.currentStep = 3;
      request.status = "Approved";
    }
    request.currentStep = 3;
    await request.save();
    res.status(200).json({ status: "success", message: "Forwarded to Director", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const updateDeptHeadApproval = async (req, res) => {
  try {
    const request = await RequestsModel.find(deptHeadApproval = false);
    if (!request) return res.status(404).json({ status: "fail", message: "Request not found" });

    // ✅ If approved, move to DeptHead (step 2), keep status pending
    request.map( async (req) => {
      req.currentStep = 3;
      await req.save();
    }); 


    res.status(200).json({ status: "success", message: "Forwarded to DeptHead", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
}

module.exports = { getDeptHeadPendingRequests, getDeptHeadRejectedRequests, getDeptHeadApprovedRequests, deptHeadApproveOrReject, updateDeptHeadApproval };
