import { useContext } from 'react';
import { FavouritesContext } from '../contexts/favouritesContext';
import Book from '../components/Book';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

const FavouritesPage = () => {

  const { favourites } = useContext(FavouritesContext);

  return (
    <Container maxWidth="md" component="main">
      <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', mb: 4 }}>
        Favourites
      </Typography>

      {favourites.length === 0 && (
        <Typography sx={{ textAlign: 'center' }} color="text.secondary">
          Nothing starred yet. Star a book on your shelf and it will appear here.
        </Typography>
      )}

      <Grid container spacing={5} sx={{ justifyContent: 'center' }}>
        {favourites.map((book) => (
          <Book
            id={book._id}
            title={book.title}
            author={book.author}
            status={book.status}
            rating={book.rating}
            key={book._id}
          />
        ))}
      </Grid>
    </Container>
  );
};

export default FavouritesPage;
