  import mongoose from 'mongoose';

   const Schema = mongoose.Schema;

   const BookSchema = new Schema({
     title: {
       type: String,
       required: true,
       trim: true, //trims trailing spaces
       minlength: 2,
       maxlength: 100
     },
     author: {
       type: String,
       required: true,
       trim: true,
       minlength: 2,
       maxlength: 100
     },
     status: {
       type: String,
       enum: ['To read', 'Reading', 'Finished'],
       required: true
     },
     rating: {
       type: Number,
       min: 1,
       max: 5
     },
     notes: {
       type: String,
       trim: true,
       maxlength: 2000
     },
     userId: {
       type: Schema.Types.ObjectId, // pointer to another mongo document ( user)
       ref: 'User'
     }
   });

   // A rating only makes sense once the book has been finished.
   BookSchema.path('rating').validate(function (value) {
     return !value || this.status === 'Finished';
   }, 'Only finished books can be rated');

   export default mongoose.model('Book', BookSchema);