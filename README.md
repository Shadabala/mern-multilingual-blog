# MERN Multilingual Blog Platform

A production-ready, full-stack blog platform built using the MERN (MongoDB, Express, React, Node) stack. It supports multilingual localization, secure subscription payments with Stripe, and media asset storage via AWS S3.

---

## Features

### 🌐 Multi-language Support
- Seamless English and Hindi language translation.
- Dynamic language switching utilizing `i18next`.
- SEO-friendly localized URLs.

### 🔒 Secure Authentication
- Robust JWT-based authentication (Access & Refresh tokens).
- User Registration, Login, and Authorization middleware.
- Protected client-side routes and API endpoints.

### 💳 Stripe Payment Integration
- Secure payment checkout workflow.
- Subscription plans and membership support.
- API webhook/callback verification of payments.

### ☁️ AWS S3 Integration
- Easy-to-use image uploads via `multer` and AWS SDK.
- Media library storage with presigned URLs.
- High-performance, optimized file delivery.

### 📈 SEO Optimization
- Dynamic meta tags and browser page titles.
- Open Graph protocol support for social sharing previews.
- Structured JSON-LD schema markup.
- Automatic sitemap generation.

### ✍️ Blog Management
- Full CRUD operations (Create, Read, Update, Delete) for blog posts.
- Interactive Rich Text Editor integration.
- Organizing posts by Categories and Tags.

---

## Tech Stack

### Frontend
- **React.js** (v19)
- **Redux Toolkit** (State Management)
- **React Router** (Routing & Navigation)
- **Material-UI (MUI)** (Component Library)
- **i18next** (Internationalization)

### Backend
- **Node.js** & **Express.js** (API Framework)
- **MongoDB** & **Mongoose** (Database & ODM)
- **Multer** & **AWS SDK v3** (File Uploads)
- **Stripe SDK** (Payment Integration)

---

## Architecture Diagram

```
+------------------+       HTTPS Request        +-----------------------+
|   React Client   | <========================> |      Express API      |
|  (Port: 3000)    |                            |     (Port: 8000)      |
+------------------+                            +-----------+-----------+
         ^                                                  |
         |                                                  |
         | Checkout / Payments                              | ODM / Queries
         v                                                  v
+------------------+                            +-----------------------+
|  Stripe Gateway  |                            |        MongoDB        |
|  (Payments Auth) |                            |   (Data Repository)   |
+------------------+                            +-----------------------+
         ^
         |
         | Direct / Presigned Uploads
         v
+------------------+
|  AWS S3 Bucket   |
|  (Media Assets)  |
+------------------+
```

---

## Installation & Setup

### Prerequisites
Make sure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v16.x or higher)
- [MongoDB](https://www.mongodb.com/) (Local server or MongoDB Atlas URI)
- Stripe Account (for Developer API Keys)
- AWS Account (with S3 Bucket permissions)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/Shadabala/mern-multilingual-blog.git
cd mern-multilingual-blog
```

---

### Step 2: Backend Configuration (Server)
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` root directory:
   ```env
   # Database Configuration
   DB_USERNAME=your_mongodb_username
   DB_PASSWORD=your_mongodb_password
   DB=mongodb://localhost/your_db_name # Or your MongoDB Atlas connection string

   # Security
   PORT=8000
   ACCESS_SECRET_KEY=your_jwt_access_secret_key
   REFRESH_SECRET_KEY=your_jwt_refresh_secret_key

   # Payments
   STRIPE_SECRET_KEY=your_stripe_secret_key
   CLIENT_URL=http://localhost:3000

   # Storage Driver Configuration ("local" or "s3")
   FILESYSTEM_DRIVER=s3

   # AWS S3 Configurations (Required if FILESYSTEM_DRIVER=s3)
   AWS_ACCESS_KEY_ID=your_aws_access_key_id
   AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
   AWS_REGION=your_aws_s3_bucket_region
   AWS_BUCKET_NAME=your_aws_s3_bucket_name
   ```
4. Start the backend server in development mode:
   ```bash
   npm start
   ```
   *The server runs by default on `http://localhost:8000`.*

---

### Step 3: Frontend Configuration (Client)
1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `client` root directory:
   ```env
   REACT_APP_API=http://localhost:8000
   ```
4. Start the frontend React app:
   ```bash
   npm start
   ```
   *The client dev server runs by default on `http://localhost:3000`.*

---

## Production Deployment

### Building the Frontend
To compile the React frontend for a production environment, run the following command inside the `client` directory:
```bash
npm run build
```
This generates a highly-optimized static asset bundle in the `/client/build` folder.