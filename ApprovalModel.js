const mongoose = require('mongoose');
const { Schema } = mongoose;

const ApprovalSchema = new Schema({
  requestId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Request', 
    required: true 
},
  stepOrder: { 
    type: Number, 
    required: true 
},
  approverId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User' 
}, 
  approverRole: { 
    type: String, 
    enum: ['Manager', 'DeptHead', 'Director'], 
    required: true 
},
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected'], 
    default: 'Pending' 
},
  comments: { 
    type: String 
},
}, { timestamps: true });

const ApprovalModel = mongoose.model('Approval', ApprovalSchema);
module.exports = ApprovalModel;
