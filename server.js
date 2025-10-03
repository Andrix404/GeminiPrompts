const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // For large image uploads
app.use(express.static(path.join(__dirname)));

// Data file path
const DATA_FILE = path.join(__dirname, 'prompts-data.json');

// Ensure data file exists
async function ensureDataFile() {
    try {
        await fs.access(DATA_FILE);
    } catch (error) {
        // File doesn't exist, create it with empty data
        await fs.writeFile(DATA_FILE, JSON.stringify({
            prompts: [],
            lastUpdated: new Date().toISOString(),
            totalPrompts: 0,
            version: '1.0'
        }, null, 2));
    }
}

// Read prompts data
async function readPromptsData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading prompts data:', error);
        return { prompts: [], lastUpdated: new Date().toISOString(), totalPrompts: 0 };
    }
}

// Write prompts data
async function writePromptsData(data) {
    try {
        data.lastUpdated = new Date().toISOString();
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing prompts data:', error);
        return false;
    }
}

// API Routes

// GET /api/prompts - Load all prompts
app.get('/api/prompts', async (req, res) => {
    try {
        const data = await readPromptsData();
        res.json({
            success: true,
            prompts: data.prompts || [],
            totalPrompts: data.totalPrompts || 0,
            lastUpdated: data.lastUpdated
        });
    } catch (error) {
        console.error('Error loading prompts:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to load prompts'
        });
    }
});

// POST /api/prompts - Save new prompt
app.post('/api/prompts', async (req, res) => {
    try {
        const newPrompt = req.body;

        // Validate required fields
        if (!newPrompt.title || !newPrompt.prompt || !newPrompt.category) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: title, prompt, category'
            });
        }

        // Read current data
        const data = await readPromptsData();

        // Add new prompt
        newPrompt.id = Date.now().toString();
        newPrompt.date = new Date().toISOString().split('T')[0];
        data.prompts.unshift(newPrompt);

        // Keep only latest 100 prompts
        if (data.prompts.length > 100) {
            data.prompts = data.prompts.slice(0, 100);
        }

        data.totalPrompts = data.prompts.length;

        // Write back to file
        const success = await writePromptsData(data);

        if (success) {
            res.json({
                success: true,
                message: 'Prompt saved successfully',
                prompt: newPrompt,
                totalPrompts: data.totalPrompts
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Failed to save prompt to file'
            });
        }

    } catch (error) {
        console.error('Error saving prompt:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to save prompt'
        });
    }
});

// PUT /api/prompts/:id - Update existing prompt (optional)
app.put('/api/prompts/:id', async (req, res) => {
    try {
        const promptId = req.params.id;
        const updatedPrompt = req.body;

        const data = await readPromptsData();
        const promptIndex = data.prompts.findIndex(p => p.id === promptId);

        if (promptIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Prompt not found'
            });
        }

        // Update the prompt
        data.prompts[promptIndex] = { ...data.prompts[promptIndex], ...updatedPrompt };

        const success = await writePromptsData(data);

        if (success) {
            res.json({
                success: true,
                message: 'Prompt updated successfully',
                prompt: data.prompts[promptIndex]
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Failed to update prompt'
            });
        }

    } catch (error) {
        console.error('Error updating prompt:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update prompt'
        });
    }
});

// DELETE /api/prompts/:id - Delete prompt (optional)
app.delete('/api/prompts/:id', async (req, res) => {
    try {
        const promptId = req.params.id;

        const data = await readPromptsData();
        const originalLength = data.prompts.length;
        data.prompts = data.prompts.filter(p => p.id !== promptId);

        if (data.prompts.length === originalLength) {
            return res.status(404).json({
                success: false,
                error: 'Prompt not found'
            });
        }

        data.totalPrompts = data.prompts.length;
        const success = await writePromptsData(data);

        if (success) {
            res.json({
                success: true,
                message: 'Prompt deleted successfully'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Failed to delete prompt'
            });
        }

    } catch (error) {
        console.error('Error deleting prompt:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete prompt'
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// Serve index.html for all non-API routes (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize and start server
async function startServer() {
    await ensureDataFile();
    console.log('Data file initialized');

    app.listen(PORT, () => {
        console.log(`🚀 Gemini Prompts Gallery Server running on port ${PORT}`);
        console.log(`📁 Serving static files from: ${__dirname}`);
        console.log(`🔗 Access your gallery at: http://localhost:${PORT}`);
        console.log(`💾 Prompts data stored in: ${DATA_FILE}`);
    });
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down server gracefully...');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Shutting down server gracefully...');
    process.exit(0);
});

// Start the server
startServer().catch(console.error);