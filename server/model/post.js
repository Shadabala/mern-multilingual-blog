import mongoose from 'mongoose';

const PostSchema = mongoose.Schema({
    title: {
        en: { type: String, required: true },
        ar: { type: String, default: '' },
        hi: { type: String, default: '' }
    },
    description: {
        en: { type: String, required: true },
        ar: { type: String, default: '' },
        hi: { type: String, default: '' }
    },
    picture: {
        type: String,
        required: false
    },
    username: {
        type: String,
        required: true
    },
    categories: {
        type: Array,
        required: false
    },
    published: {
        type: Boolean,
        default: false
    },
    premium: {
        type: Boolean,
        default: false
    },
    createdDate: {
        type: Date,
        default: Date.now
    },
    updatedDate: {
        type: Date
    },
    price: {
        type: Number,
        default: 0
    }
});


const post = mongoose.model('post', PostSchema);

export default post;