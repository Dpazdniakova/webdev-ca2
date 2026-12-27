import Book from '../components/Book';
import AddBookForm from '../components/AddBookForm';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getBooks, addBook, deleteBook, updateBook } from "../api/bookshelf-api";
import Grid from '@mui/material/Grid';
import Container from '@mui/material/Container';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

const emptyForm = {
  title: "",
  author: "",
  status: "To read",
  notes: ""
};

function BooksPage() {
// server data is the only source of truth, only server data displayed by react
  const { data: books, isPending, isError, error } = useQuery({ 
    queryKey: ['books'], // cache label 
    queryFn: getBooks  // how to request data
  });

  const [formState, setFormState] = useState(emptyForm);

  //Both guards must sit below every hook, and above any use of books.
  if (isPending) return <CircularProgress />;
  if (isError) return <Alert severity="error">{error.message}</Alert>;

  //Copy the book ( not mutate the cache) & put in the request body
  const statusChangeHandler = (bookIndex, newStatus) => {
    updateBook({ ...books[bookIndex], status: newStatus });
  }

  const ratingChangeHandler = (bookIndex, newRating) => {
    updateBook({ ...books[bookIndex], rating: newRating });
  }

  const deleteHandler = (bookIndex) => {
    deleteBook(books[bookIndex]._id);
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
    // a book is rated from its card once finished, never on creation
    await addBook({ ...formState });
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
          {books.map((book, index) => (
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
