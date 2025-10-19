const Comment = require("../models/Comment");
const BlogPost = require("../models/BlogPost");

// @desc    Add a comment to a blog post
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res) => {
    try {
       const {postId} = req.params;
       const {content, parentComment} = req.body;

       // Check if the blog post exists
       const post = await BlogPost.findById(postId);
       if (!post) {
           return res.status(404).json({ message: "Blog post not found" });
       }
       const comment = await Comment.create({
        post: postId,
        author: req.user._id,
        content,
        parentComment: parentComment || null,
       });
       await comment.populate("author", "name profileImageUrl");
         res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ message: "Failed to add comment", error: error.message });
    }
};

// @desc    Get comments for a specific blog post
// @route   GET /api/comments/:postId
// @access  Public
const getAllComments = async (req, res) => {
    try {
        // Fetch all comments
        const comments = await Comment.find().populate("author", "name profileImageUrl").populate("post", "title coverImageUrl").sort({ createdAt: -1 });
        
        //Create a map of comments by post
        const commentMap = {};
        comments.forEach(comment => {
            comment = comment.toObject();
            comment.replies = [];
            commentMap[comment._id] = comment;
        });

        //Nest replies under their parent comments
        const nestedComments = [];
        comments.forEach(comment => {
            if (comment.parentComment) {
                const parent = commentMap[comment.parentComment];
                if (parent) {
                    parent.replies.push(commentMap[comment._id]);
                }
            } else {
                nestedComments.push(commentMap[comment._id]);
            }
        });

        res.status(200).json(nestedComments);
        
    } catch (error) {
        res.status(500).json({ message: "Failed to get comments", error: error.message });
    }
};

// @desc    get comments for a specific blog post
// @route   GET /api/comments/:postId
// @access  Public

const getCommentsByPost = async (req, res) => {
    try {
        const {postId} = req.params;
        const comments = await Comment.find({ post: postId }).populate("author", "name profileImageUrl").sort({ createdAt: -1 });

        const commentMap = {};
        comments.forEach(comment => {
            comment = comment.toObject();
            comment.replies = [];
            commentMap[comment._id] = comment;
        });

        const nestedComments = [];
        comments.forEach(comment => {
            if (comment.parentComment) {
                const parent = commentMap[comment.parentComment];
                if (parent) {
                    parent.replies.push(commentMap[comment._id]);
                }
            } else {
                nestedComments.push(commentMap[comment._id]);
            }
        });
        res.status(200).json(nestedComments);
        
    } catch (error) {
        res.status(500).json({ message: "Failed to get comments", error: error.message });
    }

};

// @desc    Delete a comment
// @route   DELETE /api/comments/:commentId
// @access  Private

const deleteComment = async (req, res) => {
    try {
        const {commentId} = req.params;
        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ message: "Comment not found" });
        }

        //Delete the comment
        await Comment.deleteOne({ _id: commentId });

        //Delete all replies to this comment
        await Comment.deleteMany({ parentComment: commentId });
        res.status(200).json({ message: "Comment and its replies deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete comments", error: error.message });
    }
};

module.exports = {
    addComment,
    getCommentsByPost,
    getAllComments,
    deleteComment,
};