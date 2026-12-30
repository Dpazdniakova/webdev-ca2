import { useContext } from 'react';
import { Link } from 'react-router';
import { FavouritesContext } from '../contexts/favouritesContext';
import IconButton from '@mui/material/IconButton';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import DeleteIcon from '@mui/icons-material/Delete';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Rating from '@mui/material/Rating';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

const Book = (props) => {

    const { isFavourite, addToFavourites, removeFromFavourites } = useContext(FavouritesContext);
    const starred = isFavourite(props.id);

    return (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card
                sx={{
                    backgroundColor: props.status === 'Finished' ? 'lightgrey' : 'lightblue',
                    padding: '20px'
                }}
            >
                <CardHeader
                    title={
                        <Link to={`/books/${props.id}`}>
                            {props.title}
                        </Link>
                    }
                    sx={{
                        backgroundColor: 'white',
                        borderRadius: '3px',
                        padding: '20px',
                        textAlign: 'center'
                    }}
                />

                <CardContent>
                    <Typography
                        component="p"
                        variant="subtitle1"
                        align="center"
                        sx={{ fontStyle: 'italic', mb: 2 }}
                    >
                        by {props.author}
                    </Typography>

                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            mb: 2
                        }}
                    >
                        {/* only finished books can be rated, so the stars lock until then.
                            No passed changeRating handler means this card is used by favourites page, hence read-only too.*/}
                        <Rating
                            value={props.rating || 0}
                            readOnly={props.status !== 'Finished' || !props.changeRating}
                            onChange={(event, newRating) => props.changeRating(newRating)}
                        />

                        {props.status !== 'Finished' && (
                            <Typography variant="caption" color="text.secondary">
                                Finish the book to rate it
                            </Typography>
                        )}
                    </Box>
                    {/* Status dropdown */}
                    <TextField
                        select
                        fullWidth
                        size="small"
                        label="Status"
                        value={props.status}
                        disabled={!props.changeStatus}
                        onChange={(event) => props.changeStatus(event.target.value)}
                        sx={{ backgroundColor: 'white' }}
                    >
                        <MenuItem value="To read">To read</MenuItem>
                        <MenuItem value="Reading">Reading</MenuItem>
                        <MenuItem value="Finished">Finished</MenuItem>
                    </TextField>
                </CardContent>

                <CardActions sx={{ justifyContent: 'center', padding: '20px' }}>
                    <IconButton
                        onClick={() => starred
                            ? removeFromFavourites(props.id)
                            : addToFavourites(props.id)}
                    >
                        {starred ? <StarIcon color="warning" /> : <StarBorderIcon />}
                    </IconButton>

                    {/* the favourites page passes no deleteBook */}
                    {props.deleteBook && (
                        <Button
                            variant="contained"
                            size="small"
                            color="error"
                            onClick={props.deleteBook}
                            startIcon={<DeleteIcon />}
                        >
                            Delete
                        </Button>
                    )}
                </CardActions>
            </Card>
        </Grid>
    )
}

export default Book;
