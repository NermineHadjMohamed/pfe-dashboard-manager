const mongoose = require('mongoose')
const RoleSchema = new mongoose.Schema({
    role_name:String,
    description:String,
   
},{
    timestamps:true
}
) 
const RoleModel= mongoose.model("roles",RoleSchema)
module.exports = RoleModel