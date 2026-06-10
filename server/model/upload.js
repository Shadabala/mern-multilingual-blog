import mongoose from "mongoose";

const uploadSchema = new mongoose.Schema(
    {
        file_original_name: {
            type: String,
            default: null,
        },
        file_name: {
            type: String,
            required: true,
        },
        user_id: {
            type: String,
            default: null,
        },
        file_size: {
            type: Number,
            default: null,
        },
        extension: {
            type: String,
            default: null,
        },
        type: {
            type: String,
            default: null,
        },
    },
    { timestamps: true }
);

export default mongoose.model("Upload", uploadSchema);

