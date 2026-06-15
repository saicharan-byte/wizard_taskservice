import express from "express";
import * as registrationService from '../services/registrationService.js';

const router = express.Router();

// Create a registration
router.post("/create", async (req, res) => {
    res.json(await registrationService.createRegistration(req.body, req.headers["token"]));
});

// Get all registrations (admin)
router.get("/getall", async (req, res) => {
    const response = await registrationService.getAllRegistrations(req.headers.token);
    res.json(response);
});

// Get my registrations (student by email)
router.get("/getmy/:EMAIL", async (req, res) => {
    const { EMAIL } = req.params;
    const response = await registrationService.getMyRegistrations(EMAIL, req.headers.token);
    res.json(response);
});

// Delete registration
router.delete("/delete/:ID", async (req, res) => {
    const { ID } = req.params;
    const response = await registrationService.deleteRegistration(ID, req.headers.token);
    res.json(response);
});

// Update registration
router.put("/update/:ID", async (req, res) => {
    const { ID } = req.params;
    const response = await registrationService.updateRegistration(ID, req.body, req.headers.token);
    res.json(response);
});

export default router;
