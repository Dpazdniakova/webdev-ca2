import path from 'path';
import dotenv from 'dotenv';
import express from 'express';
import booksRouter from './api/books'; 
import './db';
// other imports
import cors from 'cors';
//... other imports
import usersRouter from './api/users';
import authenticate from './authenticate';

dotenv.config();

const errHandler = (err, req, res, next) => {
  // Mongoose rejected the data. That is the client's fault, not a server fault, so it gets a 400 and the validators' own messages. 
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ code: 400, msg: messages.join(', ') });
  }

  // An id that is not a valid ObjectId - no document could ever match it 
  if (err.name === 'CastError') {
    return res.status(404).json({ code: 404, msg: 'Unable to find Book' });
  }

  /* if the error in development then send stack trace to display whole error,
  if it's in production then just send error message  */
  if(process.env.NODE_ENV === 'production') {
    return res.status(500).send(`Something went wrong!`);
  }
  res.status(500).send(`Hey!! You caught the error 👍👍. Here's the details: ${err.stack} `);
};

const app = express();
// Enable CORS for all requests
app.use(cors());

const port = process.env.PORT;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
//Users router
app.use('/api/users', usersRouter);
   app.use('/api/books', authenticate, booksRouter); // each request runs authenticate which verifies the token and attaches the user object to a request
app.use(errHandler);

app.listen(port, () => {
  console.info(`Server running at ${port}`);
});