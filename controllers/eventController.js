import express from "express";
import * as eventService from '../services/eventService.js';

const router = express.Router();

router.post("/create", async (req, res) => {
    res.json(await eventService.createEvent(req.body, req.headers["token"]));
});

router.get("/getall", async (req, res) => {
    const response = await eventService.getAllEvents();
    res.json(response);
});

router.delete("/delete/:ID", async (req, res) => {
    const { ID } = req.params;
    const response = await eventService.deleteEvent(ID, req.headers["token"]);
    res.json(response);
});

router.put("/update/:ID", async (req, res) => {
    const { ID } = req.params;
    const response = await eventService.updateEvent(ID, req.body, req.headers["token"]);
    res.json(response);
});

// Vector Search endpoint
router.get("/search", async (req, res) => {
    const query = req.query.q || '';
    if (!query.trim()) {
        return res.json({ code: 400, message: "Query parameter 'q' is required" });
    }
    const response = await eventService.searchEvents(query);
    res.json(response);
});

// Re-index embeddings for existing events
router.post("/reindex", async (req, res) => {
    const response = await eventService.reindexEmbeddings();
    res.json(response);
});

export default router;
