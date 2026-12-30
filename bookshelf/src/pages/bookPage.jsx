import { useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getBook, updateBook, deleteBook } from '../api/bookshelf-api';
import { FavouritesContext } from '../contexts/favouritesContext';
import IconButton from '@mui/material/IconButton';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Rating from '@mui/material/Rating';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';

const BookPage = () => {
  //The :id segment of /books/:id
  const { id } = useParams();

  //The key has to say which book, or every book shares one cache entry
  const { data: book, isPending, isError, error } = useQuery({
    queryKey: ['book', id],
    queryFn: () => getBook(id)
  });

  if (isError) return <Alert severity="error">{error.message}</Alert>;
  if (isPending) return <CircularProgress />;

  //The form is only mounted once the book exists so it can get the values from it
  return <BookForm key={book._id} book={book} />;
};

const BookForm = (props) => {
  const book = props.book;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isFavourite, addToFavourites, removeFromFavourites } = useContext(FavouritesContext);
  const starred = isFavourite(book._id);

  //The inputs edit a local copy & the cached book itself stays read-only
  const [form, setForm] = useState(book);

  const saveMutation = useMutation({
    mutationFn: updateBook,
    onSuccess: () => {
      //not only the book's state but also the shelf's state changes
      queryClient.invalidateQueries({ queryKey: ['book', book._id] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
    }
  });

  const removeMutation = useMutation({
    mutationFn: deleteBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      navigate('/books');
    }
  });

  //One handler for every named input, instead of a case per field
  const changeHandler = (event) => {
    const next = { ...form, [event.target.name]: event.target.value };
    //un-finishing a book drops its rating, otherwise it's deadlocked because of UI
    if (event.target.name === 'status' && event.target.value !== 'Finished') {
      next.rating = null;
    }
    setForm(next);
  }

  const saveHandler = (event) => {
    event.preventDefault();
    saveMutation.mutate(form);
  }

  return (
    <Container maxWidth="sm" component="main" sx={{ my: 4 }}>

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
        <Typography variant="h4">
          {book.title}
        </Typography>
        <IconButton
          onClick={() => starred
            ? removeFromFavourites(book._id)
            : addToFavourites(book._id)}
        >
          {starred ? <StarIcon color="warning" /> : <StarBorderIcon />}
        </IconButton>
      </Stack>

      <Stack component="form" spacing={3} onSubmit={saveHandler}>
        <TextField
          required
          name="title"
          label="Book Title"
          value={form.title}
          onChange={changeHandler}
        />

        <TextField
          required
          name="author"
          label="Author"
          value={form.author}
          onChange={changeHandler}
        />

        <TextField
          select
          required
          name="status"
          label="Status"
          value={form.status}
          onChange={changeHandler}
        >
          <MenuItem value="To read">To read</MenuItem>
          <MenuItem value="Reading">Reading</MenuItem>
          <MenuItem value="Finished">Finished</MenuItem>
        </TextField>

        <Stack>
          <Typography component="legend" variant="caption" color="text.secondary">
            Rating
          </Typography>
          <Rating
            value={form.rating || 0}
            readOnly={form.status !== 'Finished'}
            onChange={(event, newRating) => setForm({ ...form, rating: newRating })}
          />
        </Stack>

        <TextField
          name="notes"
          label="Notes"
          multiline
          rows={4}
          value={form.notes || ""}
          onChange={changeHandler}
        />

        {saveMutation.isError && (
          <Alert severity="error">{saveMutation.error.message}</Alert>
        )}

        {saveMutation.isSuccess && (
          <Alert severity="success">Saved</Alert>
        )}

        <Stack direction="row" spacing={2}>
          <Button
            type="submit"
            variant="contained"
            disabled={saveMutation.isPending}
          >
            Save
          </Button>
          <Button
            type="button"
            variant="outlined"
            color="error"
            disabled={removeMutation.isPending}
            onClick={() => removeMutation.mutate(book._id)}
          >
            Delete
          </Button>

          <Button component={Link} to="/books">
            Back to shelf
          </Button>
        </Stack>
      </Stack>
    </Container>
  );
};

export default BookPage;
