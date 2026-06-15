import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema({
    studentName: {type: String, required: true},
    eventName: {type: String, required: true},
    email: {type: String, required: true},
    phone: {type: String, required: true},
    createdby: {type: Number, required: false}
},
{
    timestamps: {createdAt: 'createdat', updatedAt: 'updatedat'}
});

const Registrations = mongoose.model("Registrations", registrationSchema);

export default Registrations;
