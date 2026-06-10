import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
    {
        postId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "post",
            required: true,
        },
        stripeSessionId: {
            type: String,
            required: true,
            unique: true,
        },
        stripePaymentIntentId: {
            type: String,
        },
        amount: Number,
        currency: String,
        status: {
            type: String,
            enum: ["pending", "success", "failed"],
            default: "pending",
        },
        username: {
            type: String,
            required: true,
        },
        customerEmail: String,
        failureReason: String,
    },
    { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);