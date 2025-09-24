// models/Notification.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const NotificationSchema = new Schema({
  userId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true, 
    index: true 
},
  type: { 
    type: String, 
    required: true 
},
  payload: { 
    type: Schema.Types.Mixed, 
    default: {} 
},
  read: { 
    type: Boolean, 
    default: false 
}
}, { timestamps: true });

// Index for user's unread notificatio
// 
const NotificationsModel = mongoose.model('Notification', NotificationSchema);
module.exports = NotificationsModel;