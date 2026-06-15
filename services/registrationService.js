import Registrations from "../models/registration.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const SECRETE_KEY = process.env.SECRETE_KEY;

// Create Registration
export async function createRegistration(data, token) {
    let response;
    try {
        const payload = jwt.verify(token, SECRETE_KEY);
        data.createdby = payload.crid;
        await Registrations.create(data);
        response = { code: 200, message: "Registration submitted successfully" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

// Get All Registrations (for admin)
export async function getAllRegistrations(token) {
    let response;
    try {
        const payload = jwt.verify(token, SECRETE_KEY);
        const registrations = await Registrations.find().sort({ _id: -1 });
        response = { code: 200, registrations: registrations };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

// Get My Registrations (for student - by email)
export async function getMyRegistrations(email, token) {
    let response;
    try {
        const payload = jwt.verify(token, SECRETE_KEY);
        const registrations = await Registrations.find({ email: email }).sort({ _id: -1 });
        response = { code: 200, registrations: registrations };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

// Delete Registration
export async function deleteRegistration(id, token) {
    let response;
    try {
        const payload = jwt.verify(token, SECRETE_KEY);
        await Registrations.findOneAndDelete({ _id: id });
        response = { code: 200, message: "Registration has been deleted" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

// Update Registration
export async function updateRegistration(id, data, token) {
    let response;
    try {
        const payload = jwt.verify(token, SECRETE_KEY);
        await Registrations.findOneAndUpdate({ _id: id }, data);
        response = { code: 200, message: "Registration updated successfully" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}
