const mongoose = require('mongoose');
const { Schema } = mongoose;

const RequestSchema = new Schema({
  title: { 
    type: String, 
    required: true 
}, 
  type: { 
    type: String, 
    required: true, 
    enum: ['LEAVE', 'BUDGET', 'PROJECT'] },
  description: { 
    type: String 
},
  createdBy: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
},
amount: {
    type: Number,
    required: function() { return this.type === 'BUDGET'; },
    min: [0, 'Amount must be positive'],
    default: function() { return this.type === 'BUDGET' ? 0 : undefined; }
},
  chainId: { 
    type: Schema.Types.ObjectId, 
    ref: 'ApprovalChain', 
    required: true 
},
comments:[{
    type: String,
    default: "",  
}],
  status: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected'], 
    default: 'Pending' 
},
  currentStep: { 
    type: Number, 
    default: 0
},
  setCurrentStep: {
    type: Number,  
    default: 0
}, 
  managerApproval: {
    type: Boolean,
    default: false
},
  deptHeadApproval: {
    type: Boolean,
    default: false
},
  directorApproval: {
    type: Boolean,
    default: false
},
  role: {
    type: String,
    required: true,
}
  
  }, { timestamps: true });

const RequestsModel = mongoose.model('Request', RequestSchema);
module.exports = RequestsModel;