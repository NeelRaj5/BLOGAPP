const BlogPost = require('../models/BlogPost');
const mongoose = require('mongoose');


// @desc    Create a new blog post
// @route   POST /api/posts
// @access  Private (Admin only)
const createPost = async (req, res) => {
    try {
        const { title, content, coverImageUrl, tags, isDraft, generateByAI } = req.body;

        const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

        const newPost = new BlogPost({
            title,
            content,
            slug,
            coverImageUrl,
            tags,
            author: req.user._id,
            isDraft,
            generateByAI,
        });
        await newPost.save();
        res.status(201).json(newPost);

    } catch (error) {
        res.status(500).json({ message: 'Failed to create post', error: error.message });
    }
};

// @desc    Update a blog post
// @route   PUT /api/posts/:id
// @access  Private (Admin only)
const updatePost = async (req, res) => {
    try {
        const post = await BlogPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        if (post.author.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            return res.status(403).json({ message: 'Not authorized to update this post' });
        }

        const updatedData = req.body;
        if (updatedData.title) {
            updatedData.slug = updatedData.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
        }

        const updatedPost = await BlogPost.findByIdAndUpdate(req.params.id, updatedData, { new: true });
        res.status(200).json(updatedPost);

    } catch (error) {
        res.status(500).json({ message: 'Failed to update post', error: error.message });
    }
};

// @desc    Delete a blog post
// @route   DELETE /api/posts/:id
// @access  Private (Admin only)
const deletePost = async (req, res) => {
    try {
        const post = await BlogPost.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        await post.deleteOne();
        res.status(200).json({ message: 'Post deleted successfully' });

    } catch (error) {
        res.status(500).json({ message: 'Failed to delete post', error: error.message });
    }
};

// @desc    Get all blog posts with pagination
// @route   GET /api/posts
// @access  Public

const getAllPosts = async (req, res) => {
    try {
        const status = req.query.status || 'published'; // 'published' or 'draft'
        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        const skip = (page - 1) * limit;

        //Determin filter for main posts response
        let filter = {};
        if (status === 'published') {
            filter.isDraft = false;
        } else if (status === 'draft') {
            filter.isDraft = true;
        }

        //Fetch paginated posts
        const posts = await BlogPost.find(filter)
        .populate('author', 'username email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        //Count total for pagination and tab counts
        const [totalCount, allCount, publishedCount, draftCount] = await Promise.all([
            BlogPost.countDocuments(filter),
            BlogPost.countDocuments({}),
            BlogPost.countDocuments({ isDraft: false }),
            BlogPost.countDocuments({ isDraft: true }),
        ]);

        res.json({
            posts,
            page,
            totalPages: Math.ceil(totalCount / limit),
            totalCount,
            counts: { all: allCount, published: publishedCount, draft: draftCount }
        });


    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch posts', error: error.message });
    }
};


// @desc    Get a blog post by slug
// @route   GET /api/posts/slug/:slug
// @access  Public
const getPostBySlug = async (req, res) => {
    try {
        const post = await BlogPost.findOne({ slug: req.params.slug}).populate("author", "name profileImageUrl");
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch post', error: error.message });
    }
};


// @desc    Get blog posts by tag
// @route   GET /api/posts/tag/:tag
// @access  Public
const getPostByTag = async (req, res) => {
    try {
        const posts = await BlogPost.find({ tags: req.params.tag, isDraft: false }).populate("author", "name profileImageUrl").sort({ createdAt: -1 });
        res.json(posts);

    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch posts by tag', error: error.message });
    }
};

// @desc    Search blog posts
// @route   GET /api/posts/search?query=
// @access  Public
const searchPosts = async (req, res) => {
    try {
        const query = req.query.query;
        const posts = await BlogPost.find({ 
            isDraft: false,
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { content: { $regex: query, $options: 'i' } },
                { tags: { $regex: query, $options: 'i' } }
            ]
        }).populate("author", "name profileImageUrl").sort({ createdAt: -1 });
        res.json(posts);

    } catch (error) {
        res.status(500).json({ message: 'Search failed', error: error.message });
    }
};

// @desc    Increment view count of a blog post
// @route   POST /api/posts/:id/view
// @access  Public
const incrementView = async (req, res) => {
    try {
        await BlogPost.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
        res.status(200).json({ message: 'View count incremented' });

    } catch (error) {
        res.status(500).json({ message: 'Failed to increment view count', error: error.message });
    }
};

// @desc    Like a blog post
// @route   POST /api/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
    try {
        await BlogPost.findByIdAndUpdate(req.params.id, { $inc: { likes: 1 } });
        res.status(200).json({ message: 'Post liked' });

    } catch (error) {
        res.status(500).json({ message: 'Failed to like post', error: error.message });
    }
};

// @desc    Get top 5 trending blog posts based on views and likes
// @route   GET /api/posts/trending
// @access  Public
const getTopPosts = async (req, res) => {
    try {
        const posts = await BlogPost.find({ isDraft: false })
        .sort({ views: -1, likes: -1 })
        .limit(5)

        res.json(posts);

    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch top posts', error: error.message });
    }
};

module.exports = {
    createPost,
    updatePost,
    deletePost,
    getAllPosts,
    getPostBySlug,
    getPostByTag,
    searchPosts,
    incrementView,
    likePost,
    getTopPosts,
};

