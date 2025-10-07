const RequestsModel = require("./RequestsModel");

// Get requests pending for DeptHead
const getDirectorPendingRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Pending",
      currentStep: 3, // 👈 step 2 is for DeptHead
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getDirectorRejectedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Rejected",
      currentStep: 3, 
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

const getDirectorApprovedRequests = async (req, res) => {
  try {
    const requests = await RequestsModel.find({
      status: "Approved",
      currentStep: 3 , // 👈 step > 1 means Manager has approved
    });

    res.status(200).json({ status: "success", results: requests.length, requests });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

// DeptHead approves or rejects
const directorApproveOrReject = async (req, res) => {
  try {
    const { action, comments } = req.body;

    const request = await RequestsModel.findById(req.params.id);
    if (!request) return res.status(404).json({ status: "fail", message: "Request not found" });
    request.comments.push(comments);
    if (action === "Rejected") {
      request.status = "Rejected";
      await request.save();
      return res.status(200).json({ status: "success", message: "Rejected by Director", request });
    }

    // ✅ If approved, final step → mark as Approved
    request.status = "Approved";
    await request.save();

    res.status(200).json({ status: "success", message: "Request fully approved ✅", request });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};

module.exports = { getDirectorPendingRequests, getDirectorRejectedRequests, getDirectorApprovedRequests, directorApproveOrReject };
