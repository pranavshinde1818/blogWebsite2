const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// Blog storage file
const dataPath = path.join(__dirname, 'data.json');

// Initialize data if not exists
if (!fs.existsSync(dataPath)) {
    const DEFAULT_BLOGS = [
        {
            id: 1,
            title: 'Getting Started with Modern Web Development',
            description: 'Learn the fundamentals of HTML, CSS, and JavaScript to build beautiful, responsive websites from scratch.',
            author: 'Sarah Mitchell',
            category: 'Web Development',
            date: '2026-02-10',
            image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=640&q=80',
            content: `<p>Web development has evolved tremendously over the past decade...</p>`
        },
        {
            id: 2,
            title: 'The Art of Minimalist Design',
            description: 'Discover why less is more when it comes to UI/UX design.',
            author: 'David Chen',
            category: 'Design',
            date: '2026-02-08',
            image: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=640&q=80',
            content: `<p>Minimalist design isn't about removing elements until nothing is left...</p>`
        }
    ];
    fs.writeFileSync(dataPath, JSON.stringify(DEFAULT_BLOGS, null, 2));
}

function readData() {
    const data = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(data);
}

function writeData(data) {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

// REST API
app.get('/api/blogs', (req, res) => {
    const blogs = readData();
    res.json(blogs);
});

app.get('/api/blogs/:id', (req, res) => {
    const blogs = readData();
    const blog = blogs.find(b => b.id === parseInt(req.params.id));
    if (blog) res.json(blog);
    else res.status(404).json({ error: 'Not found' });
});

app.post('/api/blogs', (req, res) => {
    const blogs = readData();
    const newBlog = req.body;
    newBlog.id = blogs.length > 0 ? Math.max(...blogs.map(b => b.id)) + 1 : 1;
    newBlog.date = new Date().toISOString().split('T')[0];
    blogs.unshift(newBlog);
    writeData(blogs);
    res.status(201).json(newBlog);
});

// AI API Routes

/**
 * Build a loremflickr URL that returns a real photo matching the given keywords.
 * loremflickr.com is purpose-built for this: free, no API key, keyword-relevant.
 * Adding a numeric `lock` seed keeps the same image stable for the same post.
 *   https://loremflickr.com/{w}/{h}/{kw1},{kw2}?lock={seed}
 */
function buildImageUrl(keywords, seed) {
    // Sanitise: lowercase, strip punctuation, take first 3 tokens, join with comma
    const terms = keywords
        .toLowerCase()
        .replace(/[^a-z0-9\s,]/g, '')
        .split(/[\s,]+/)
        .filter(Boolean)
        .slice(0, 3)
        .join(',');
    const safeSeed = seed || Math.floor(Math.random() * 9000) + 1000;
    return `https://loremflickr.com/1280/720/${terms}?lock=${safeSeed}`;
}

// 1. Generate Blog Content
app.post('/api/generate-blog', async (req, res) => {
    const { topic } = req.body;

    if (!topic) return res.status(400).json({ error: 'Topic is required' });

    try {
        const prompt = `
Write a professional blog post about "${topic}".
Return ONLY a valid JSON object — no markdown, no code fences, no extra text — with exactly these keys:
{
  "title": "A catchy, specific title directly about the topic",
  "description": "A short 2-sentence description",
  "content": "Full blog content as valid HTML using <p>, <h3>, <ul>, <li> tags. Minimum 400 words.",
  "imageKeywords": "3 comma-separated concrete English nouns/adjectives that describe the ideal cover photo for this specific topic. Be specific and visual, e.g. for JavaScript: 'javascript code screen', for meditation: 'meditation calm nature', for cooking pasta: 'pasta cooking kitchen'"
}`;

        const result = await model.generateContent(prompt);
        let text = result.response.text();
        // Strip any accidental markdown fences
        text = text.replace(/```json/gi, '').replace(/```/g, '').trim();

        const generated = JSON.parse(text);

        // Use a deterministic seed from the title so the same blog always gets the same image
        const seed = generated.title
            .split('')
            .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 9000 + 1000;

        const keywords = (generated.imageKeywords || topic).trim();
        generated.image = buildImageUrl(keywords, seed);

        // Clean up internal field before sending to client
        delete generated.imageKeywords;

        res.json(generated);
    } catch (error) {
        console.error('Error generating blog:', error);
        res.status(500).json({ error: 'Failed to generate blog content' });
    }
});

// 2. Summarize Blog Content
app.post('/api/summarize-blog', async (req, res) => {
    const { content } = req.body;

    if (!content) return res.status(400).json({ error: 'Content is required' });

    try {
        const prompt = `
      Summarize the following blog content in 3 short, concise bullet points mapping to HTML <ul> and <li> tags.
      Content: "${content}"
      Return ONLY valid HTML elements like: <ul><li>Point 1</li><li>Point 2</li><li>Point 3</li></ul>
    `;
        const result = await model.generateContent(prompt);
        let summaryHtml = result.response.text().trim();
        res.json({ summary: summaryHtml });
    } catch (error) {
        console.error('Error summarizing blog:', error);
        res.status(500).json({ error: 'Failed to summarize blog content' });
    }
});

const PORT =process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
