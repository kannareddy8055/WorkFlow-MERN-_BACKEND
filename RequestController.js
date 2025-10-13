const RequestsModel = require("./RequestsModel");
const ApprovalChainModel = require("./ApprovalChainModel");
const ApprovalChainStepModel = require("./ApprovalChainStepModel");
/**
 * Create a new request
 */
const createRequest = async (req, res) => {
  try {
    const user = req.user || {id: req.body.requestorId, userRole: req.body.userRole};
    if (!user) {
      return res.status(401).json({ status: "fail", message: "User not authenticated" });
    }

    const { requestType, type, details = {}, title, amount, description } = req.body;
    const finalType = requestType || type;
    if (!finalType) {
      return res.status(400).json({ status: "fail", message: "Request type is required" });
    }

    const chain = await ApprovalChainModel.findOne({ requestType: finalType });
    if (!chain) {
      return res.status(404).json({ status: "fail", message: "No approval chain found" });
    }

    const newRequest = await RequestsModel.create({
      title: title || details.title || "Untitled Request",
      type: finalType.replace("_REQUEST", "").toUpperCase(),
      description: description || details.description || "",
      createdBy: req.user ? req.user.id : user.id,
      amount: amount || details.amount || 0,
      chainId: chain._id,
      status: "Pending",     // 👈 Always pending until last approver
      currentStep: 0,  
      role: user.userRole,      // 👈 Start from first approver
    });

    res.status(201).json({
      status: "success",
      message: "Request created successfully",
      request: newRequest,
    });
  } catch (err) {
    console.error("Error creating request:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
};




/**
 * Get all requests for logged-in user
 */
const getMyRequests = async (req, res) => {
  try {
    const userId = req.user?.id || req.query.userId || req.body.userId;
    if (!userId) {
      return res.status(400).json({ status: "fail", message: "User ID is required" });
    }
    
    const requests = await RequestsModel.find({ createdBy: userId })
      .populate("chainId")
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};


/**
 * Get a single request by ID
 */
const getRequestById = async (req, res) => {
  try {
    console.log("Fetching request with ID:", req.params.id);
    const request = await RequestsModel.find({createdBy : req.params.id});

    if (!request) {
      return res.status(404).json({ status: "fail", message: "Request not found" });
    }
    res.status(200).json({ status: "success", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

/**
 * Update request status (for approvers)
 */
const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body; // Approved / Rejected
    if (!["Approved", "Rejected", "Pending"].includes(status)) {
      return res.status(400).json({ status: "fail", message: "Invalid status" });
    }

    const request = await RequestsModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ status: "fail", message: "Request not found" });
    }

    request.status = status;
    await request.save();

    res.status(200).json({ status: "success", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getPendingRequests = async (req, res) => {
  try {
    const user = req.user || req.body.user;
    if (!user || !user.role) {
      return res.status(401).json({ status: "fail", message: "Unauthorized" });
    }

    const role = user.role[0]; // e.g. "Manager" or "DeptHead"

    // Get all steps where this role is approver
    const steps = await ApprovalChainStepModel.find({ approverRole: role });

    const chainIds = steps.map(s => s.chainId);

    // Find requests where current step matches this role
    const requests = await RequestsModel.find({
      chainId: { $in: chainIds },
      status: "Pending",
    }).populate("createdBy", "name email");

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    console.error("Error fetching pending requests:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
};


// APPROVE / REJECT request and move it forward
// APPROVE / REJECT request and move it forward
const approveOrRejectRequest = async (req, res) => {
  try {
    const { action } = req.body; // "Approved" | "Rejected"
    const user = req.user || req.body.user;

    const request = await RequestsModel.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ status: "fail", message: "Request not found" });
    }

    // If rejected → mark final status
    if (action === "Rejected") {
      request.status = "Rejected";
      await request.save();
      return res.status(200).json({ status: "success", message: "Request rejected ❌", request });
    }

    // If approved → check if there is a next approver
    const chainSteps = await ApprovalChainStepModel.find({ chainId: request.chainId }).sort("stepOrder");
    const currentStep = request.currentStep;
    const nextStep = chainSteps.find(step => step.stepOrder === currentStep + 1);

    if (nextStep) {
      // 👉 Move to next approver, but keep status = "Pending"
      request.currentStep = currentStep + 1;
      await request.save();
      return res.status(200).json({
        status: "success",
        message: `Moved to next approver: ${nextStep.approverRole}`,
        request,
      });
    } else {
      // 👉 No next step → final approval
      request.status = "Approved";
      await request.save();
      return res.status(200).json({
        status: "success",
        message: "Request fully approved ✅",
        request,
      });
    }
  } catch (err) {
    console.error("Error approving/rejecting request:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
};


module.exports = {
  createRequest,
  getMyRequests,
  getRequestById,
  updateRequestStatus,
  getPendingRequests,
  approveOrRejectRequest,
};
