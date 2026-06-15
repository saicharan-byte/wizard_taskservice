import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
    name: {type: String, required: true},
    date: {type: String, required: true},
    createdby: {type: Number, required: false},
    embedding: {type: [Number], default: []}   // Vector embedding for semantic search
}, {
    timestamps: true
});

const Events = mongoose.model("Events", eventSchema);
export default Events;
