import express from 'express';
import Book from './bookModel';
import asyncHandler from 'express-async-handler';

const router = express.Router(); // eslint-disable-line

// Get the logged in user's books
router.get('/', asyncHandler(async (req, res) => {
    const filter = { userId: req.user._id };
    if (req.query.status) { // optionally, status filtering 
        filter.status = req.query.status;
    }
    const books = await Book.find(filter);
    res.status(200).json(books);
}));

// Create a book
router.post('/', asyncHandler(async (req, res) => {
    const newBook = req.body;
    newBook.userId = req.user._id;
    const book = await Book(newBook).save();
    res.status(201).json(book);
}));

// Update a book
router.put('/:id', asyncHandler(async (req, res) => {
    // only the user who owns a book entry gets to update it ( otherwise a user could just edit the uuid in browser and modify a book that isn't theirs)
    const book = await Book.findOne({
        _id: req.params.id,
        userId: req.user._id,
    });
    if (!book) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Book' });
    }
    // the body must never reassign a book's identity or its owner for safety reasons
    delete req.body._id;
    delete req.body.userId;
    // load, change, save so every validator runs exactly as it does on create
    Object.assign(book, req.body);
    await book.save();
    res.status(200).json(book);
}));

// Delete a book
router.delete('/:id', asyncHandler(async (req, res) => {
    const result = await Book.deleteOne({
        _id: req.params.id,
        userId: req.user._id,
    });
    if (result.deletedCount) {
        res.status(204).json();
    } else {
        res.status(404).json({ code: 404, msg: 'Unable to find Book' });
    }
}));

// get a book
router.get('/:id', asyncHandler(async (req, res) => {
    const book = await Book.findOne({
        _id: req.params.id,
        userId: req.user._id
    });
    if (!book) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Book' });
    }
    res.status(200).json(book);
}));

export default router;
