const mongoose = require("mongoose");
const  Schema  = mongoose.Schema;

const UserSchema = new Schema({
    name: {
        type:String,
        required:true,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    userType: {
        type: String,
        required: false,
        default: "student"
    },
    password:{
        type:String,
        required:true,
    }
});
module.exports = mongoose.model("UserModel", UserSchema); 
