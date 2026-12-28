import Book from '../components/Book';
import AddBookForm from '../components/AddBookForm';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
  
  const queryClient = useQueryClient();
  const invalidateBooks = () => {
    queryClient.invalidateQueries({ queryKey: ['books'] });
  }

  const addMutation = useMutation({
    mutationFn: addBook,
    onSuccess: () => {
      invalidateBooks();
      setFormState(emptyForm); //Only clear the form once the book has actually saved.
    }
  });

  const updateMutation = useMutation({
    mutationFn: updateBook,
    onSuccess: invalidateBooks
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBook,
    onSuccess: invalidateBooks
  });

  //Both guards must sit below every hook, and above any use of books.
  if (isPending) return <CircularProgress />;
  if (isError) return <Alert severity="error">{error.message}</Alert>;

  //Copy the book ( not mutate the cache) & put in the request body
  const statusChangeHandler = (bookIndex, newStatus) => {
    updateMutation.mutate({ ...books[bookIndex], status: newStatus });
  }

  const ratingChangeHandler = (bookIndex, newRating) => {
    updateMutation.mutate({ ...books[bookIndex], rating: newRating });
  }

  const deleteHandler = (bookIndex) => {
    deleteMutation.mutate(books[bookIndex]._id);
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

  const formSubmitHandler = (event) => {
    event.preventDefault();
    addMutation.mutate({ ...formState }); // a book is rated from its card once finished, never on creation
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
              id={book._id}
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
            submitting={addMutation.isPending}
          />
        </Grid>
      </Container>
      {/* End Footer */}

    </>
  );
}

export default BooksPage;
