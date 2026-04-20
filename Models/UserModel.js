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
    authProvider: {
        type: String,
        required: false,
        default: 'local',
        enum: ['local', 'google'],
    },
    googleSub: {
        type: String,
        required: false,
        default: '',
    },
    password:{
        type:String,
        required:false,
        default: '',
    }
});
module.exports = mongoose.model("UserModel", UserSchema); 
