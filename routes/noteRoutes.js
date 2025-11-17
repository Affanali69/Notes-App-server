import express from 'express';
import auth from '../middleware/auth.js'; 
import Note from '../models/Note.js'; 

const router = express.Router();

router.post('/', auth, async (req, res) => {
    const { title, content } = req.body; 

    if (!title || !content) {
        return res.status(400).json({ msg: 'Title and content are required' });
    }

    try {
        const newNote = new Note({
            title,
            content,
            user: req.user.id 
        });

        const note = await newNote.save();
        res.status(201).json(note);
    } catch (err) {
        console.error("Note Creation Error:", err.message);
        if (err.name === 'ValidationError') {
            return res.status(400).json({ msg: 'Validation failed: ' + err.message });
        }
        res.status(500).send('Server error: Failed to create note');
    }
});


router.get('/', auth, async (req, res) => {
    try {
        const notes = await Note.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json(notes);
    } catch (err) {
        console.error("Fetch Notes Error:", err.message);
        res.status(500).send('Server error: Failed to fetch notes');
    }
});


router.patch('/:id', auth, async (req, res) => {
    const { title, content } = req.body;

    try {
        const note = await Note.findOne({ _id: req.params.id, user: req.user.id });

        if (!note) {
            return res.status(404).json({ msg: 'Note not found or user unauthorized' });
        }

        if (title !== undefined) note.title = title;
        if (content !== undefined) note.content = content; 

        await note.save();

        res.json(note); 

    } catch (err) {
        console.error("Update Note Error:", err.message);
        if (err.kind === 'ObjectId' || err.name === 'CastError') {
            return res.status(400).json({ msg: 'Invalid Note ID' });
        }
        res.status(500).send('Server error: Failed to update note');
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });

        if (!note) {
            return res.status(404).json({ msg: 'Note not found or user unauthorized' });
        }

        res.json({ msg: 'Note successfully deleted' });

    } catch (err) {
        console.error("Delete Note Error:", err.message);
        if (err.kind === 'ObjectId' || err.name === 'CastError') {
            return res.status(400).json({ msg: 'Invalid Note ID' });
        }
        res.status(500).send('Server error: Failed to delete note');
    }
});


export default router;