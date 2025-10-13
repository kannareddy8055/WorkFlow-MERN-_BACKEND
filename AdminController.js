const RequestsModel = require("./RequestsModel");
const ApprovalChainStepModel = require("./ApprovalChainStepModel");
const { set } = require("mongoose");

// Get requests pending for Manager
const getAdminPendingRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Pending",
      currentStep: 0, // 👈 step 1 is for Manager
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getAdminRejectedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Rejected",
      currentStep: 0, // 👈 step 1 is for Manager
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getAdminApprovedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
       $or: [
    { status: "Pending", currentStep: { $gt: 0 } },
    { status: "Approved", currentStep: { $gte: 0 } }
  ]// 👈 step > 1 means Manager has approved
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};




// Manager approves or rejects
const adminApproveOrReject = async (req, res) => {
  try {
    const { action } = req.body; // "Approved" | "Rejected"
    const request = await RequestsModel.findById(req.params.id);
    if (!request) return res.status(404).json({ status: "fail", message: "Request not found" });
    if (action === "Rejected") {
      request.status = "Rejected";
      await request.save();
      return res.status(200).json({ status: "success", message: "Rejected by Admin", request });
    }

    // ✅ If approved, move to DeptHead (step 2), keep status pending
    if (request.currentStep === 0 && request.setCurrentStep !== 0) {
      request.status = "Approved"
    } else if (request.setCurrentStep > request.currentStep) {
        request.currentStep = 1;
    }


    await request.save();

    res.status(200).json({ status: "success", message: "Forwarded to DeptHead", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};


const setAdminCurrentStep = async (req, res) => {
  try {
    const { setCurrentStep } = req.body;
    const request = await RequestsModel.findById(req.params.id);
    if (!request) return res.status(404).json({ status: "fail", message: "Request not found" });

    request.setCurrentStep = setCurrentStep;
    

    if (setCurrentStep === 1 && request.currentStep === 0) {
      request.managerApproval = true;
   
    } else if (setCurrentStep === 2 && request.currentStep === 0) {
      request.managerApproval = true; 
    
      request.deptHeadApproval = true;
      
    } else if (setCurrentStep === 3 && request.currentStep === 0) {
      request.managerApproval = true;
     
      request.deptHeadApproval = true;
    
      request.directorApproval = true;
      
    } else if (setCurrentStep === 4 && request.currentStep === 1) {
      request.deptHeadApproval = true;
      
    } else if (setCurrentStep === 5 && request.currentStep === 1) {
      request.directorApproval = true;
     
    } else if (setCurrentStep === 6 && request.currentStep === 1) {
      request.managerApproval = true;
      
      request.directorApproval = true;
    } else if (setCurrentStep === 7 && request.currentStep === 1) {
      request.deptHeadApproval = true;
      request.directorApproval = true;
    }

    await request.save();
    res.status(200).json({ status: "success", message: "Step updated", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

module.exports = { getAdminPendingRequests, getAdminRejectedRequests, getAdminApprovedRequests, adminApproveOrReject, setAdminCurrentStep };
