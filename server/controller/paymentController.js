import Stripe from "stripe";
import Post from "../model/post.js";
import Payment from "../model/payment.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// CREATE CHECKOUT SESSION + SAVE PENDING PAYMENT
export const createCheckoutSession = async (req, res) => {
    try {
        const { postId } = req.body;

        if (!postId) {
            return res.status(400).json({
                message: "postId is required",
            });
        }

        // Fetch post from database to get the real price and title (prevents client tampering)
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({
                message: "Post not found",
            });
        }

        const price = post.price || 10; // default to 10 if price is not set
        const title = post.title?.en || post.title || "Premium Blog Post";
        const username = req.user?.username;

        if (!username) {
            return res.status(401).json({
                message: "Unauthorized: Username not found in token",
            });
        }

        // 1. Create the Stripe Checkout Session first
        const session = await stripe.checkout.sessions.create({
            mode: "payment",
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        product_data: {
                            name: title,
                        },
                        unit_amount: Math.round(Number(price) * 100),
                    },
                    quantity: 1,
                },
            ],
            success_url: `${process.env.CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/payment-cancel?session_id={CHECKOUT_SESSION_ID}`,
            metadata: {
                postId: postId.toString(),
                username,
            },
        });

        // 2. Save the pending payment record in our DB using the Stripe Session ID
        const payment = await Payment.create({
            postId,
            stripeSessionId: session.id,
            amount: Number(price),
            currency: "usd",
            status: "pending",
            username,
        });

        res.status(200).json({
            url: session.url,
            paymentId: payment._id,
        });
    } catch (error) {
        console.error("Create checkout error:", error);
        res.status(500).json({
            message: error.message,
        });
    }
};

// VERIFY SUCCESS PAYMENT
export const verifyPaymentSuccess = async (req, res) => {
    try {
        const { session_id } = req.query;

        if (!session_id) {
            return res.status(400).json({
                message: "session_id is required",
            });
        }

        const session = await stripe.checkout.sessions.retrieve(session_id);
        const postId = session.metadata?.postId;

        if (!postId) {
            return res.status(400).json({
                message: "Invalid payment session metadata",
            });
        }

        if (session.payment_status === "paid") {
            // Upgrade the blog post to premium status
            await Post.findByIdAndUpdate(postId, {
                premium: true,
            });

            // Update payment record to success
            const payment = await Payment.findOneAndUpdate(
                { stripeSessionId: session.id },
                {
                    stripePaymentIntentId: session.payment_intent,
                    amount: session.amount_total / 100,
                    currency: session.currency,
                    status: "success",
                    customerEmail: session.customer_details?.email,
                    failureReason: null,
                },
                { new: true }
            );

            return res.status(200).json({
                success: true,
                message: "Payment successful. Post upgraded to premium.",
                payment,
            });
        }

        // If not paid, update status to pending
        const payment = await Payment.findOneAndUpdate(
            { stripeSessionId: session.id },
            {
                stripePaymentIntentId: session.payment_intent,
                status: "pending",
            },
            { new: true }
        );

        res.status(200).json({
            success: false,
            message: "Payment is still pending",
            payment,
        });
    } catch (error) {
        console.error("Verify success error:", error);
        res.status(500).json({
            message: error.message,
        });
    }
};

// RECORD FAILED / CANCELLED PAYMENT
export const verifyPaymentCancel = async (req, res) => {
    try {
        const { session_id } = req.query;

        if (!session_id) {
            return res.status(400).json({
                message: "session_id is required",
            });
        }

        const session = await stripe.checkout.sessions.retrieve(session_id);

        const payment = await Payment.findOneAndUpdate(
            { stripeSessionId: session.id },
            {
                stripePaymentIntentId: session.payment_intent,
                status: "failed",
                failureReason: "User cancelled or payment failed",
            },
            { new: true }
        );

        res.status(200).json({
            success: false,
            message: "Payment failed or cancelled",
            payment,
        });
    } catch (error) {
        console.error("Verify cancel error:", error);
        res.status(500).json({
            message: error.message,
        });
    }
};

// GET ALL PAYMENTS FOR THE LOGGED-IN USER
export const getAllPayments = async (req, res) => {
    try {
        const username = req.user?.username;

        if (!username) {
            return res.status(401).json({
                message: "Unauthorized: Username not found in token",
            });
        }

        const payments = await Payment.find({ username })
            .populate("postId")
            .sort({ createdAt: -1 });

        res.status(200).json(payments);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};