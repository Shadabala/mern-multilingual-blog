import mongoose from 'mongoose';

const CategorySchema = mongoose.Schema({
    name: {
        en: { type: String, required: true },
        ar: { type: String, required: true }
    },
    status: {
        type: Boolean,
        default: true
    }
});


const category = mongoose.model('category', CategorySchema);

export default category;