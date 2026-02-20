const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');

// ── GET /notes ───────────────────────────────────────────────
// Returns all notes ordered by most recently updated
exports.getAllNotes = (req, res) => {
    try {
        const notes = db.prepare('SELECT * FROM notes ORDER BY updated_at DESC').all();
        res.json({ success: true, data: notes });
    } catch (err) {
        console.error('Error fetching notes:', err.message);
        res.status(500).json({ success: false, message: 'Failed to fetch notes' });
    }
};

// ── POST /notes ──────────────────────────────────────────────
// Creates a new note
exports.createNote = (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ success: false, message: 'Title and content are required' });
        }

        const id = uuidv4();
        const now = new Date().toISOString();

        const stmt = db.prepare(
            'INSERT INTO notes (id, title, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
        );
        stmt.run(id, title.trim(), content.trim(), now, now);

        const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
        res.status(201).json({ success: true, data: note });
    } catch (err) {
        console.error('Error creating note:', err.message);
        res.status(500).json({ success: false, message: 'Failed to create note' });
    }
};

// ── PUT /notes/:id ───────────────────────────────────────────
// Updates an existing note by ID
exports.updateNote = (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ success: false, message: 'Title and content are required' });
        }

        // Check if note exists
        const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Note not found' });
        }

        const now = new Date().toISOString();
        const stmt = db.prepare('UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ?');
        stmt.run(title.trim(), content.trim(), now, id);

        const updated = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
        res.json({ success: true, data: updated });
    } catch (err) {
        console.error('Error updating note:', err.message);
        res.status(500).json({ success: false, message: 'Failed to update note' });
    }
};

// ── DELETE /notes/:id ────────────────────────────────────────
// Deletes a note by ID
exports.deleteNote = (req, res) => {
    try {
        const { id } = req.params;

        const existing = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Note not found' });
        }

        db.prepare('DELETE FROM notes WHERE id = ?').run(id);
        res.json({ success: true, message: 'Note deleted successfully' });
    } catch (err) {
        console.error('Error deleting note:', err.message);
        res.status(500).json({ success: false, message: 'Failed to delete note' });
    }
};
