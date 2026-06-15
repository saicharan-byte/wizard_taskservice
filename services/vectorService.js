/**
 * Vector Search Service
 * 
 * Generates semantic embeddings for text and performs
 * similarity-based retrieval using cosine similarity.
 * 
 * How it works:
 * 1. Text is tokenized into words
 * 2. Each word activates related "concept dimensions"
 * 3. The resulting vector captures the MEANING of the text
 * 4. Cosine similarity compares two vectors by meaning
 */

// ─── Concept-Based Embedding ─────────────────────────────────
// Each concept is a dimension in our vector space.
// Words activate the concepts they relate to.
const CONCEPTS = [
    { name: 'technology',     words: ['tech', 'technology', 'software', 'hardware', 'computer', 'computing', 'digital', 'cyber', 'code', 'coding', 'developer', 'programming', 'web', 'app', 'system', 'platform', 'iot', 'cloud', 'devops', 'api'] },
    { name: 'ai_ml',          words: ['ai', 'artificial', 'intelligence', 'machine', 'learning', 'neural', 'deep', 'data', 'algorithm', 'model', 'nlp', 'chatbot', 'automation', 'robotics', 'bot', 'predict', 'classification', 'regression'] },
    { name: 'competition',    words: ['hackathon', 'hack', 'competition', 'contest', 'challenge', 'race', 'tournament', 'battle', 'compete', 'win', 'prize', 'championship', 'quiz', 'olympiad'] },
    { name: 'education',      words: ['workshop', 'training', 'tutorial', 'seminar', 'class', 'course', 'lecture', 'study', 'learn', 'education', 'teach', 'academic', 'school', 'university', 'college', 'session', 'bootcamp', 'certification'] },
    { name: 'networking',     words: ['summit', 'conference', 'meetup', 'networking', 'forum', 'symposium', 'convention', 'gathering', 'expo', 'exhibition', 'fair', 'talk', 'keynote', 'panel', 'webinar'] },
    { name: 'science',        words: ['science', 'research', 'experiment', 'lab', 'laboratory', 'physics', 'chemistry', 'biology', 'stem', 'innovation', 'discovery', 'thesis', 'journal', 'paper'] },
    { name: 'arts_creative',  words: ['art', 'creative', 'design', 'music', 'dance', 'drama', 'theater', 'film', 'photography', 'painting', 'craft', 'cultural', 'culture', 'literary', 'poetry', 'writing'] },
    { name: 'sports',         words: ['sports', 'sport', 'athletic', 'fitness', 'game', 'match', 'run', 'marathon', 'cricket', 'football', 'basketball', 'volleyball', 'badminton', 'swimming', 'yoga'] },
    { name: 'business',       words: ['business', 'entrepreneur', 'startup', 'market', 'finance', 'management', 'leadership', 'strategy', 'pitch', 'investor', 'venture', 'product', 'brand', 'commerce', 'trade'] },
    { name: 'health',         words: ['health', 'medical', 'wellness', 'mental', 'hospital', 'doctor', 'nurse', 'pharmacy', 'nutrition', 'fitness', 'awareness', 'campaign', 'blood', 'donation', 'first', 'aid'] },
    { name: 'environment',    words: ['environment', 'green', 'eco', 'climate', 'sustainability', 'recycle', 'nature', 'conservation', 'pollution', 'energy', 'solar', 'renewable', 'clean', 'earth', 'planet'] },
    { name: 'social',         words: ['social', 'community', 'volunteer', 'charity', 'ngo', 'welfare', 'outreach', 'awareness', 'impact', 'service', 'help', 'support', 'society', 'cause', 'drive'] },
    { name: 'gaming',         words: ['gaming', 'game', 'esports', 'play', 'video', 'virtual', 'reality', 'vr', 'ar', 'augmented', 'simulation', 'console', 'mobile', 'multiplayer', 'rpg'] },
    { name: 'security',       words: ['security', 'cyber', 'hacking', 'ethical', 'ctf', 'capture', 'flag', 'encryption', 'privacy', 'firewall', 'vulnerability', 'penetration', 'testing', 'threat'] },
    { name: 'web_dev',        words: ['web', 'frontend', 'backend', 'fullstack', 'react', 'angular', 'vue', 'node', 'javascript', 'html', 'css', 'responsive', 'website', 'ui', 'ux', 'design'] },
    { name: 'database',       words: ['database', 'sql', 'nosql', 'mongodb', 'mysql', 'postgresql', 'data', 'analytics', 'visualization', 'tableau', 'powerbi', 'bigdata', 'warehouse', 'pipeline'] },
    { name: 'mobile_dev',     words: ['mobile', 'android', 'ios', 'flutter', 'react', 'native', 'swift', 'kotlin', 'app', 'application', 'smartphone', 'tablet', 'wearable'] },
    { name: 'career',         words: ['career', 'job', 'placement', 'interview', 'resume', 'internship', 'hiring', 'recruitment', 'opportunity', 'skill', 'professional', 'industry', 'corporate'] },
    { name: 'fest_cultural',  words: ['fest', 'festival', 'celebration', 'annual', 'day', 'night', 'party', 'carnival', 'gala', 'inauguration', 'ceremony', 'event', 'show', 'performance'] },
    { name: 'open_source',    words: ['open', 'source', 'github', 'git', 'contribute', 'contribution', 'community', 'free', 'linux', 'foss', 'collaboration', 'repository', 'project'] }
];

const EMBEDDING_DIM = CONCEPTS.length; // 20 dimensions

/**
 * Tokenize text into lowercase words
 */
function tokenize(text) {
    return text.toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 1);
}

/**
 * Generate a semantic embedding vector for the given text.
 * Each dimension represents how strongly the text relates to a concept.
 * 
 * @param {string} text - Input text to embed
 * @returns {number[]} - Normalized embedding vector of size EMBEDDING_DIM
 */
export function generateEmbedding(text) {
    const words = tokenize(text);
    const vector = new Array(EMBEDDING_DIM).fill(0);

    for (const word of words) {
        for (let i = 0; i < CONCEPTS.length; i++) {
            const concept = CONCEPTS[i];
            // Check if word matches or is a substring of any concept word
            for (const cw of concept.words) {
                if (word === cw || cw.startsWith(word) || word.startsWith(cw)) {
                    vector[i] += 1.0;
                    break;
                }
            }
        }
    }

    // Normalize the vector (unit vector)
    const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
    if (magnitude > 0) {
        for (let i = 0; i < vector.length; i++) {
            vector[i] = parseFloat((vector[i] / magnitude).toFixed(6));
        }
    }

    return vector;
}

/**
 * Compute cosine similarity between two vectors.
 * Returns a value between -1 and 1 (1 = identical, 0 = unrelated).
 * 
 * Formula: cos(θ) = (A · B) / (|A| × |B|)
 * 
 * @param {number[]} vecA 
 * @param {number[]} vecB 
 * @returns {number} - Similarity score between 0 and 1
 */
export function cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

    let dotProduct = 0;
    let magA = 0;
    let magB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        magA += vecA[i] * vecA[i];
        magB += vecB[i] * vecB[i];
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) return 0;

    return parseFloat((dotProduct / (magA * magB)).toFixed(6));
}

/**
 * Perform vector search across documents.
 * 
 * @param {string} query - Natural language search query
 * @param {Array} documents - Array of documents with 'embedding' field
 * @param {number} threshold - Minimum similarity score (default: 0.1)
 * @returns {Array} - Sorted results with similarity scores
 */
export function vectorSearch(query, documents, threshold = 0.1) {
    const queryEmbedding = generateEmbedding(query);

    const results = documents
        .filter(doc => doc.embedding && doc.embedding.length > 0)
        .map(doc => ({
            ...doc._doc || doc,
            similarity: cosineSimilarity(queryEmbedding, doc.embedding),
            queryEmbedding,
            documentEmbedding: doc.embedding
        }))
        .filter(doc => doc.similarity >= threshold)
        .sort((a, b) => b.similarity - a.similarity);

    return {
        query,
        queryEmbedding,
        totalResults: results.length,
        method: 'cosine_similarity',
        embeddingDimensions: EMBEDDING_DIM,
        results
    };
}

export { EMBEDDING_DIM, CONCEPTS };
