import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';

const AddBookForm = (props) => {

  return (
    <Box
      component="form"
      sx={{
        '& .MuiOutlinedInput-root': { m: 1, width: '30ch' },
      }}
      onSubmit={props.submit}
    >
      <div>
        <TextField
          required
          name="title"
          label="Book Title"
          slotProps={{ inputLabel: { shrink: true } }}
          value={props.values.title}
          onChange={(event) => props.change(event)}
        />
      </div>

      <div>
        <TextField
          required
          name="author"
          label="Author"
          slotProps={{ inputLabel: { shrink: true } }}
          value={props.values.author}
          onChange={(event) => props.change(event)}
        />
      </div>

      <div>
        <TextField
          select
          required
          name="status"
          label="Status"
          slotProps={{ inputLabel: { shrink: true } }}
          value={props.values.status}
          onChange={(event) => props.change(event)}
        >
          <MenuItem value="To read">To read</MenuItem>
          <MenuItem value="Reading">Reading</MenuItem>
          <MenuItem value="Finished">Finished</MenuItem>
        </TextField>
      </div>

      <div>
        <TextField
          name="notes"
          label="Notes"
          multiline
          rows={3}
          slotProps={{ inputLabel: { shrink: true } }}
          value={props.values.notes}
          onChange={(event) => props.change(event)}
        />
      </div>

      <div>
        {/* a second click while the POST is in flight would add the book twice */}
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={props.submitting}
          sx={{
            m: 1,
            p: 1,
            width: '95%'
          }}
        >
          {props.submitting ? "Adding..." : "Add Book"}
        </Button>
      </div>
    </Box>
  )
};

export default AddBookForm;
