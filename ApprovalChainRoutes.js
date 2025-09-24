// const express = require("express");
// const router = express.Router();
// const ApprovalChainModel = require("./ApprovalChainModel.js");
// const ApprovalChainStepModel = require("./ApprovalChainStepModel.js");

// // POST /approval-chains
// router.post("/", async (req, res) => {
//   try {
//     const { name, requestType, createdBy, steps } = req.body;

//     // Create the chain
//     const chain = await ApprovalChainModel.create({ name, requestType, createdBy });

//     // Create steps (array of { stepOrder, approverRole })
//     const stepDocs = steps.map(step => ({
//       chainId: chain._id,
//       stepOrder: step.stepOrder,
//       approverRole: step.approverRole,
//     }));
//     await ApprovalChainStepModel.insertMany(stepDocs);

//     res.status(201).json({ status: "success", chain });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ status: "error", message: err.message });
//   }
// });

// module.exports = router;



const express = require("express");
const router = express.Router();
const ApprovalChainModel = require("./ApprovalChainModel.js");
const ApprovalChainStepModel = require("./ApprovalChainStepModel.js");

// POST /approval-chains (create chain + steps at once)
router.post("/", async (req, res) => {
  try {
    const { name, requestType, createdBy, steps } = req.body;

    // 1. Create ApprovalChain
    const chain = await ApprovalChainModel.create({
      name,
      requestType,
      createdBy
    });

    // 2. Attach steps with chainId
    const stepDocs = steps.map(step => ({
      chainId: chain._id,
      stepOrder: step.stepOrder,
      approverRole: step.approverRole
    }));
    await ApprovalChainStepModel.insertMany(stepDocs);

    res.status(201).json({
      status: "success",
      message: "Approval chain created successfully",
      chain,
      steps: stepDocs
    });
  } catch (err) {
    console.error("Error creating approval chain:", err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

module.exports = router;
