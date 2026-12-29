import Book from '../components/Book';
import AddBookForm from '../components/AddBookForm';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { getBooks, addBook, deleteBook, updateBook } from "../api/bookshelf-api";
import Grid from '@mui/material/Grid';
import Container from '@mui/material/Container';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

const emptyForm = {
  title: "",
  author: "",
  status: "To read",
  notes: ""
};

function BooksPage() {
// server data is the only source of truth, only server data displayed by react
  const [status, setStatus] = useState('');

  const { data: books, isPending, isError, error } = useQuery({
    queryKey: ['books', status], 
    queryFn: () => getBooks(status) // how to request data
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
    const updated = { ...books[bookIndex], status: newStatus };
    //un-finishing a book drops its rating, which the API would otherwise reject
    if (newStatus !== 'Finished') {
      updated.rating = null;
    }
    updateMutation.mutate(updated);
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

  //clicking the button that is already active would otherwise hand null
  const statusFilterHandler = (event, newStatus) => {
    if (newStatus !== null) setStatus(newStatus);
  }

  return (
    <>
      {/* Book Card Grid */}
      <Container maxWidth="md" component="main">
        {/* Status filter */}
        <ToggleButtonGroup
          exclusive
          value={status}
          onChange={statusFilterHandler}
          sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}
        >
          <ToggleButton value="">All</ToggleButton>
          <ToggleButton value="To read">To read</ToggleButton>
          <ToggleButton value="Reading">Reading</ToggleButton>
          <ToggleButton value="Finished">Finished</ToggleButton>
        </ToggleButtonGroup>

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
        {addMutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {addMutation.error.message}
          </Alert>
        )}

        {updateMutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {updateMutation.error.message}
          </Alert>
        )}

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
