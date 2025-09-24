const mongoose = require("mongoose");
const { Schema } = mongoose;
const UserSchema = new Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
},
  password: { 
    type: String, 
    required: true 
},
  name: { 
    type: String, 
    required: true, 
    trim: true 
},
  role: { 
    type: [String], 
    enum: ['Employee', 'Manager', 'Dept Head', 'Director', 'Admin']
}, 
  managerId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    default: null 
},
  department: { 
    type: String, 
    default: null 
},
  isActive: { 
    type: Boolean, 
    default: true 
},
  profile: { 
    type: Schema.Types.Mixed, 
    default: {} 
}
}, { timestamps: true })

const UserModel = mongoose.model("WFUsersModel", UserSchema);
module.exports = UserModel;