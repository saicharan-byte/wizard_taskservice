import Events from "../models/event.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { generateEmbedding, vectorSearch } from "./vectorService.js";

dotenv.config();

const SECRETE_KEY = process.env.SECRETE_KEY || "secrete_key";

export async function createEvent(data, token) {
    let response;
    try {
        if(token) {
            const payload = jwt.verify(token, SECRETE_KEY);
            data.createdby = payload.crid;
        }
        // Generate embedding for the event name (Vector Search)
        data.embedding = generateEmbedding(data.name);
        await Events.create(data);
        response = { code: 200, message: "Event created successfully" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function getAllEvents() {
    let response;
    try {
        const eventsList = await Events.find().sort({ _id: -1 });
        response = { code: 200, events: eventsList };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function deleteEvent(id, token) {
    let response;
    try {
        if(token) {
             jwt.verify(token, SECRETE_KEY);
        }
        await Events.findOneAndDelete({ _id: id });
        response = { code: 200, message: "Event deleted successfully" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

export async function updateEvent(id, data, token) {
    let response;
    try {
        if(token) {
             jwt.verify(token, SECRETE_KEY);
        }
        if (data.name) {
            data.embedding = generateEmbedding(data.name);
        }
        await Events.findOneAndUpdate({ _id: id }, data);
        response = { code: 200, message: "Event updated successfully" };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

/**
 * Vector Search — Search events by semantic meaning.
 * Accepts a natural language query and returns events ranked by cosine similarity.
 */
export async function searchEvents(query) {
    let response;
    try {
        const allEvents = await Events.find();
        const searchResults = vectorSearch(query, allEvents);
        response = { code: 200, ...searchResults };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}

/**
 * Re-generate embeddings for all existing events that don't have one.
 * Useful for migrating existing data.
 */
export async function reindexEmbeddings() {
    let response;
    try {
        const allEvents = await Events.find();
        let updated = 0;
        for (const event of allEvents) {
            if (!event.embedding || event.embedding.length === 0) {
                event.embedding = generateEmbedding(event.name);
                await event.save();
                updated++;
            }
        }
        response = { code: 200, message: `Re-indexed ${updated} events`, total: allEvents.length, updated };
    } catch (e) {
        response = { code: 500, message: e.message };
    }
    return response;
}
