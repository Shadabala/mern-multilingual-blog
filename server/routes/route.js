import express from 'express';

import { createPost, updatePost, deletePost, getPost, getAllPosts, togglePublish } from '../controller/post-controller.js';
import { uploadImage, getImage, deleteImage, getUploadedFiles } from '../controller/image-controller.js';
import { newComment, getComments, deleteComment } from '../controller/comment-controller.js';
import { loginUser, singupUser, logoutUser } from '../controller/user-controller.js';
import { authenticateToken, createNewToken } from '../controller/jwt-controller.js';
import { getCategories, createCategory } from '../controller/category-controller.js';
import { createCheckoutSession, verifyPaymentSuccess, verifyPaymentCancel, getAllPayments, } from "../controller/paymentController.js";

import upload from '../utils/upload.js';

const router = express.Router();


// ─── Auth ────────────────────────────────────────────────────────────────────
router.post('/login', loginUser);
router.post('/signup', singupUser);
router.post('/logout', logoutUser);
router.post('/token', createNewToken);

// ─── Posts (public endpoints – no auth required) ─────────────────────────────
router.get('/posts', getAllPosts);          // homepage: published posts
router.get('/post/:id', getPost);          // post detail (public)

// ─── Posts (protected) ───────────────────────────────────────────────────────
router.post('/create', authenticateToken, createPost);
router.put('/update/:id', authenticateToken, updatePost);
router.delete('/delete/:id', authenticateToken, deletePost);
router.put('/publish/:id', authenticateToken, togglePublish);

// ─── File upload / serve / delete ────────────────────────────────────────────
router.post('/file/upload', authenticateToken, upload.single('file'), uploadImage);
router.get('/file/get_uploaded_files', authenticateToken, getUploadedFiles);
router.get('/file/:filename', getImage);
router.delete('/file/delete/:id', authenticateToken, deleteImage);



// ─── Categories (public) ─────────────────────────────────────────────────────
router.get('/categories', getCategories);
router.post('/category', authenticateToken, createCategory);

// ─── Comments ────────────────────────────────────────────────────────────────
router.post('/comment/new', authenticateToken, newComment);
router.get('/comments/:id', getComments);                        // public – anyone can read
router.delete('/comment/delete/:id', authenticateToken, deleteComment);

// ─── Payment ────────────────────────────────────────────────────────────────
router.post("/api/stripe/create-checkout-session", authenticateToken, createCheckoutSession);
router.get("/verify-success", authenticateToken, verifyPaymentSuccess);
router.get("/verify-cancel", authenticateToken, verifyPaymentCancel);
router.get("/payments", authenticateToken, getAllPayments);

export default router;