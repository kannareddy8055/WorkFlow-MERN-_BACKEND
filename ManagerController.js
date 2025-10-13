const RequestsModel = require("./RequestsModel");
const ApprovalChainStepModel = require("./ApprovalChainStepModel");

// Get requests pending for Manager
const getManagerPendingRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Pending",
      currentStep: 1,
      managerApproval: true // 👈 step 1 is for Manager
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getManagerRejectedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Rejected",
      currentStep: 1, // 👈 step 1 is for Manager
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getManagerApprovedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
       $or: [
    { status: "Pending", currentStep: { $gt: 1 }, managerApproval: true },
    { status: "Approved", currentStep: { $gte: 1 }, managerApproval: true }
  ]// 👈 step > 1 means Manager has approved
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// Manager approves or rejects
const managerApproveOrReject = async (req, res) => {
  try {
    const { action, comments } = req.body; // "Approved" | "Rejected"
    console.log("Comments received:", comments);
    const request = await RequestsModel.findById(req.params.id);
    if (!request) return res.status(404).json({ status: "fail", message: "Request not found" });
    request.comments.push(comments);
    if (action === "Rejected") {
      request.status = "Rejected";
      
      await request.save();
      return res.status(200).json({ status: "success", message: "Rejected by Manager", request });
    }

    // ✅ If approved, move to DeptHead (step 2), keep status pending

    if (request.currentStep === 1 && request.setCurrentStep === request.currentStep) {
      request.status = "Approved"
      await request.save();
      return res.status(200).json({ status: "success", message: "Approved by Manager", request });
    } 
    
    if (request.deptHeadApproval === true) {
      request.currentStep = 2;
    } 
    else if (request.deptHeadApproval === false && request.directorApproval === false) {
      request.currentStep = 3;
      request.status = "Approved";
    }
    else if (request.deptHeadApproval === false && request.directorApproval === true) {
      request.currentStep = 3;
    } 
    else if (request.directorApproval === true) {
      request.currentStep = 3;
    }
    else if (request.directorApproval === false) {
      request.currentStep = 3;
      request.status = "Approved";
    }
    await request.save();

    res.status(200).json({ status: "success", message: "Forwarded to DeptHead", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const updateManagerApproval = async (req, res) => {
  try {
    const request = await RequestsModel.find(managerApproval = false);
    if (!request) return res.status(404).json({ status: "fail", message: "Request not found" });

    // ✅ If approved, move to DeptHead (step 2), keep status pending
    request.map( async (req) => {
      req.currentStep = 2;
      await req.save();
    }); 


    res.status(200).json({ status: "success", message: "Forwarded to DeptHead", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
}

module.exports = { getManagerPendingRequests, getManagerRejectedRequests, getManagerApprovedRequests, managerApproveOrReject, updateManagerApproval };
