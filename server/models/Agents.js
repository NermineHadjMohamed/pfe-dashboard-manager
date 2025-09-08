const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  roles: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role', 
  }],
}, {
 
  timestamps: true
});


const AgentModel = mongoose.model('Agent', agentSchema);

module.exports = AgentModel;  