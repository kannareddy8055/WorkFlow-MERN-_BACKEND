// models/ApprovalChainStep.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const ApprovalChainStepSchema = new Schema({
  chainId: { 
            type: Schema.Types.ObjectId, 
            ref: 'ApprovalChain', 
            required: true 
           },
  stepOrder: { 
              type: Number, 
              required: true 
             }, // 1, 2, 3 …
  approverRole: { 
    type: String, 
    enum: ['Manager', 'DeptHead', 'Director'], 
    required: true 
  }
}, { timestamps: true });

const ApprovalChainStepModel = mongoose.model('ApprovalChainStep', ApprovalChainStepSchema);
module.exports = ApprovalChainStepModel;
