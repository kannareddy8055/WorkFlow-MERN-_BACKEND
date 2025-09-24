const mongoose = require('mongoose');
const { Schema } = mongoose;

const ApprovalChainSchema = new Schema({
  name: { 
          type: String,
          required: true 
        }, // e.g. "Leave Request Chain"
  requestType: {
              type: String, 
              required: true, 
              enum: ['LEAVE', 'BUDGET', 'PROJECT'] 
            },
  createdBy: { 
               type: Schema.Types.ObjectId, 
               ref: 'User', 
               required: true 
            }, // admin
}, { timestamps: true });

const ApprovalChainModel = mongoose.model('ApprovalChain', ApprovalChainSchema);
module.exports = ApprovalChainModel;
