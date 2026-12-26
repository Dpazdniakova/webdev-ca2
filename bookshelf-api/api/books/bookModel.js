  import mongoose from 'mongoose';

   const Schema = mongoose.Schema;

   const BookSchema = new Schema({
     title: { type: String, required: true },
     author: { type: String, required: true },
     status: {
       type: String,
       enum: ['To read', 'Reading', 'Finished'],
       required: true
     },
     rating: Number,
     notes: String,
     userId: {
       type: Schema.Types.ObjectId, // pointer to another mongo document ( user)
       ref: 'User'
     }
   });

   export default mongoose.model('Book', BookSchema);