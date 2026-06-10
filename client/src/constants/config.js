// API NOTIFICATION MESSAGES
export const API_NOTIFICATION_MESSAGES = {
    loading: {
        title: "Loading...",
        message: "Data is being loaded. Please wait"
    },
    success: {
        title: "Success",
        message: "Data successfully loaded"
    },
    requestFailure: "An error occurred while parsing request data.",
    responseFailure: "An error occurred while fetching response from server. Please try again.",
    networkError: "Unable to connect to the server. Please check internet connectivity and try again."
}

// API SERVICE URL
export const SERVICE_URLS = {
    userLogin:       { url: '/login',             method: 'POST' },
    userSignup:      { url: '/signup',            method: 'POST' },
    userLogout:      { url: '/logout',            method: 'POST' },
    getRefreshToken: { url: '/token',             method: 'POST' },

    // Posts
    getAllPosts:     { url: '/posts',             method: 'GET',    params: true },
    getPostById:    { url: '/post',              method: 'GET',    query: true  },
    createPost:     { url: '/create',            method: 'POST' },
    updatePost:     { url: '/update',            method: 'PUT',    query: true  },
    deletePost:     { url: '/delete',            method: 'DELETE', query: true  },
    togglePublish:  { url: '/publish',           method: 'PUT',    query: true  },

    // Files
    uploadFile:       { url: '/file/upload',             method: 'POST' },
    getUploadedFiles: { url: '/file/get_uploaded_files', method: 'GET',    params: true },
    deleteFile:       { url: '/file/delete',             method: 'DELETE', query: true },


    // Categories
    getCategories:  { url: '/categories',        method: 'GET' },
    createCategory: { url: '/category',          method: 'POST' },

    // Comments
    newComment:     { url: '/comment/new',       method: 'POST' },
    getAllComments:  { url: '/comments',          method: 'GET',    query: true  },
    deleteComment:  { url: '/comment/delete',    method: 'DELETE', query: true  },

    // Payments
    createCheckoutSession: { url: '/api/stripe/create-checkout-session', method: 'POST' },
    verifyPaymentSuccess:  { url: '/verify-success',                     method: 'GET',    params: true },
    verifyPaymentCancel:   { url: '/verify-cancel',                      method: 'GET',    params: true },
    getAllPayments:        { url: '/payments',                           method: 'GET' }
}