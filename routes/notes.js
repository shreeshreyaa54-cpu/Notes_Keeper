const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notesController');

// GET    /notes       → List all notes
router.get('/', notesController.getAllNotes);

// POST   /notes       → Create a new note
router.post('/', notesController.createNote);

// PUT    /notes/:id   → Update a note
router.put('/:id', notesController.updateNote);

// DELETE /notes/:id   → Delete a note
router.delete('/:id', notesController.deleteNote);

module.exports = router;
