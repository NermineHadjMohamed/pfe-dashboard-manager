const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    fullName:{
        type: String,
        required:true
    },

    email: {
        type: String,
        required:true,
        unique:true
    },
    password:{
        type: String,
        required:true
    },
    companyName: {
        type: String,
        required: false 
    },
    phoneNumber: {
        type: String,
        required: false 
    },
    postalAddress: {
        type: String,
        required: false
    }
},
   
{
    timestamps:true
}
) 
const UserModel = mongoose.model("users",UserSchema)
module.exports = UserModel