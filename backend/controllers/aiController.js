const {GoogleGenerativeAI} = require("@google/generative-ai");
const {
    blogPostIdeasPrompt,
    generateReplyPrompt,
    blogSummaryPrompt,

} = require("../utils/prompt");

const ai = new GoogleGenerativeAI({apiKey: process.env.GEMINI_API_KEY });

//@desc
//@route
//@access
const generateBlogPost = async (req, res) => {
    try {
        const {title, tone} = req.body;
        if (!title || !tone) {
            return res.status(400).json({message: "Missing required fields"});
        }
        const prompt = `Write a markdown-formatted blog post with title "${title}". Use a ${tone} tone. Include an introduction, subheadings, code examples, if relevant, and a conclusion.`;
        const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        let rawText = result.response.text();
        res.status(200).json({post: rawText});
    } catch (error) {
        res.status(500).json({
            message: "Failed to generate blog Post",
            error: error.message,
        });
    }
};

//@desc
//@route
//@access
const generateBlogPostIdeas = async (req, res) => {
    try{
        const {topics} = req.body;
        if (!topics) {
            return res.status(400).json({message: "Missing required fields"});
        }

        const prompt = blogPostIdeasPrompt(topics);
        const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(prompt);
        let rawText = result.response.text();

        //Clean it: remove ```json and ``` from beginning and end
        const cleanedText = rawText.replace(/^```json\s*/, '') // removes ```json from the start
        .replace(/```$/, '') // removes ``` from the end
        .trim(); // trims any extra whitespace

        const data = JSON.parse(cleanedText);
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({
            message: "Failed to generate blog Post Ideas",
            error: error.message,
        });
    }
};

//@desc
//@route
//@access
const generateCommentReply = async (req, res) => {
    try{
    } catch (error) {
        res.status(500).json({
            message: "Failed to generate comment Reply",
            error: error.message,
        });
    }
};

//@desc
//@route
//@access
const generatePostSummary = async (req, res) => {
    try{

    } catch (error) {
        res.status(500).json({
            message: "Failed to generate blog Post Summary",
            error: error.message,
        });
    }
};

module.exports = {
    generateBlogPost,
    generateBlogPostIdeas,
    generateCommentReply,
    generatePostSummary
};