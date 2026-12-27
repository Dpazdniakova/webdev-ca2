import Book from '../components/Book';
import AddBookForm from '../components/AddBookForm';
import { useState, useEffect } from 'react';
import { getBooks, addBook, deleteBook, updateBook } from "../api/bookshelf-api";
import Grid from '@mui/material/Grid';
import Container from '@mui/material/Container';

const emptyForm = {
  title: "",
  author: "",
  status: "To read",
  notes: ""
};

function BooksPage() {

  const [bookState, setBookState] = useState({ books: [] });

  useEffect(() => {
    getBooks().then(books => {
      setBookState({ books: books });
    });
  }, []);

  const [formState, setFormState] = useState(emptyForm);

  const statusChangeHandler = (bookIndex, newStatus) => {
    const books = [...bookState.books];
    books[bookIndex].status = newStatus;
    updateBook(books[bookIndex]);
    setBookState({ books });
  }

  const ratingChangeHandler = (bookIndex, newRating) => {
    const books = [...bookState.books];
    books[bookIndex].rating = newRating;
    updateBook(books[bookIndex]);
    setBookState({ books });
  }

  const deleteHandler = (bookIndex) => {
    const books = [...bookState.books];
    const id = books[bookIndex]._id;
    books.splice(bookIndex, 1);
    deleteBook(id);
    setBookState({ books });
  }

  const formChangeHandler = (event) => {
    let form = { ...formState };

    switch (event.target.name) {
      case "title":
        form.title = event.target.value;
        break;
      case "author":
        form.author = event.target.value;
        break;
      case "status":
        form.status = event.target.value;
        break;
      case "notes":
        form.notes = event.target.value;
        break;
      default:
        form = formState;
    }
    setFormState(form);
  }

  const formSubmitHandler = async (event) => {
    event.preventDefault();
    const books = bookState.books ? [...bookState.books] : [];
    const form = { ...formState };
    // a book is rated from its card once finished, never on creation
    const newBook = await addBook(form);
    books.push(newBook);
    setBookState({ books });
    setFormState(emptyForm);
  }

  return (
    <>
      {/* Book Card Grid */}
      <Container maxWidth="md" component="main">
        <Grid
          container
          spacing={5}
          sx={{
            justifyContent: "center"
          }}
        >
          {bookState.books.map((book, index) => (
            <Book
              title={book.title}
              author={book.author}
              status={book.status}
              rating={book.rating}
              key={book._id}
              changeStatus={(newStatus) => statusChangeHandler(index, newStatus)}
              changeRating={(newRating) => ratingChangeHandler(index, newRating)}
              deleteBook={() => deleteHandler(index)}
            />
          ))}
        </Grid>
      </Container>
      {/* End Book Card Grid */}

      {/* Footer - Add Book Form */}
      <Container
        component="footer"
        sx={{
          borderTop: (theme) => `1px solid ${theme.palette.divider}`,
          my: 6,
          py: 6,
        }}
      >
        <Grid container sx={{
          justifyContent: "center"
        }}>
          <AddBookForm
            submit={formSubmitHandler}
            change={formChangeHandler}
            values={formState}
          />
        </Grid>
      </Container>
      {/* End Footer */}

    </>
  );
}

export default BooksPage;
