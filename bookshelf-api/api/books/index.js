import express from 'express';
import Book from './bookModel';
import User from '../users/userModel';
import asyncHandler from 'express-async-handler';

const router = express.Router(); // eslint-disable-line

// Get the logged in user's favourite books
router.get('/list', asyncHandler(async (req, res) => {
    // populate follows the ref and swaps the ids for the real book documents
    const user = await User.findById(req.user._id).populate('favourites');
    res.status(200).json(user.favourites);
}));

// Add a book to the favourites
router.post('/list', asyncHandler(async (req, res) => {
    // you may only star a book you own 
    const book = await Book.findOne({
        _id: req.body.bookId,
        userId: req.user._id
    });
    if (!book) {
        return res.status(404).json({ code: 404, msg: 'Unable to find Book' });
    }
    // $addToSet adds the id only if it is not already in the array
    await User.updateOne(
        { _id: req.user._id },
        { $addToSet: { favourites: book._id } }
    );
    res.status(200).json({ code: 200, msg: 'Added to favourites' });
}));

// Remove a book from the favourites
router.delete('/list/:id', asyncHandler(async (req, res) => {
    // $pull removes every copy of the value from the array
    await User.updateOne(
        { _id: req.user._id },
        { $pull: { favourites: req.params.id } }
    );
    res.status(200).json({ code: 200, msg: 'Removed from favourites' });
}));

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
