// models/AuditLog.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const AuditLogSchema = new Schema({
  requestId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Request', 
    default: null 
},
  userId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    default: null 
},
  action: { 
    type: String, 
    required: true 
}, 
  payload: { 
    type: Schema.Types.Mixed, 
    default: {} 
}
}, { timestamps: { createdAt: true, updatedAt: false } });

// Index for retrieving audit entries quickly

const AuditLogModel = mongoose.model('AuditLog', AuditLogSchema);

module.exports = AuditLogModel;
