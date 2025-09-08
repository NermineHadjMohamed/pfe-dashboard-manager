const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const AgentRoleSchema = new Schema({
  agentId: {
    type: Schema.Types.ObjectId,
    ref: 'agents',
    required: true
  },
  roleId: {
    type: Schema.Types.ObjectId,
    ref: 'roles',
    required: true
  }
},{
  timestamps:true
});

const AgentRole = mongoose.model('agentroles', AgentRoleSchema);
module.exports = AgentRole
