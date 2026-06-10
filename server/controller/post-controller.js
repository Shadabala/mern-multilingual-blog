import Post from '../model/post.js';
import { deleteImageByUrl } from './image-controller.js';



export const createPost = async (request, response) => {
    try {
        const { title, description, categories } = request.body;
        if (!title) return response.status(400).json({ msg: 'Title is required' });
        if (!description) return response.status(400).json({ msg: 'Content description is required' });
        if (!categories) return response.status(400).json({ msg: 'Category is required' });

        // username comes from the JWT token (set by authenticateToken middleware)
        // this way it works even when the client-side context is lost on page refresh
        const username = request.user?.username;
        if (!username) return response.status(401).json({ msg: 'Unauthorized: user not found in token' });

        const post = new Post({ ...request.body, username });
        await post.save();
        response.status(200).json({ msg: 'Post saved successfully', data: post });
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}

export const updatePost = async (request, response) => {
    try {
        const { title, description, categories, picture } = request.body;
        if (!title) return response.status(400).json({ msg: 'Title is required' });
        if (!description) return response.status(400).json({ msg: 'Content description is required' });
        if (!categories || categories.length === 0) return response.status(400).json({ msg: 'Category is required' });

        const post = await Post.findById(request.params.id);
        if (!post) {
            return response.status(404).json({ msg: 'Post not found' });
        }

        if (post.picture && post.picture !== picture) {
            await deleteImageByUrl(post.picture);
        }

        await Post.findByIdAndUpdate(request.params.id, {
            $set: { ...request.body, updatedDate: new Date() }
        });
        response.status(200).json({ msg: 'Post updated successfully' });
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}

export const deletePost = async (request, response) => {
    try {
        const post = await Post.findById(request.params.id);
        if (!post) {
            return response.status(404).json({ msg: 'Post not found' });
        }
        await Post.findByIdAndDelete(request.params.id);
        await deleteImageByUrl(post.picture);
        response.status(200).json({ msg: 'Post deleted successfully' });
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}

export const togglePublish = async (request, response) => {
    try {
        const post = await Post.findById(request.params.id);
        if (!post) {
            return response.status(404).json({ msg: 'Post not found' });
        }
        await Post.findByIdAndUpdate(request.params.id, {
            $set: { published: !post.published, updatedDate: new Date() }
        });
        response.status(200).json({ msg: `Post ${!post.published ? 'published' : 'unpublished'} successfully`, published: !post.published });
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}

export const getPost = async (request, response) => {
    try {
        const post = await Post.findById(request.params.id);
        response.status(200).json(post);
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}

export const getAllPosts = async (request, response) => {
    const { username, category } = request.query;
    let filter = {};
    try {
        if (username) {
            // Dashboard: show all posts by this user regardless of publish status
            filter = { username };
        } else if (category && category !== 'All') {
            // Homepage: only published posts for that category
            filter = { categories: category, published: true };
        } else {
            // Homepage default: only published posts
            filter = { published: true };
        }
        const posts = await Post.find(filter).sort({
            premium: -1,
            createdDate: -1,
            updatedDate: -1
        });
        response.status(200).json(posts);
    } catch (error) {
        response.status(500).json({ msg: error.message });
    }
}