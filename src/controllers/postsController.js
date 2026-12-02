import fs from "fs";
import path from "path";
import { getAllPosts, createPost, updatePost, deletePost } from "../models/postsModel.js";
import generateDescriptionWithGemini from "../services/geminiService.js";

/**
 * Lists all registered posts.
 */
export async function listPosts(req, res) {
    try {
        const posts = await getAllPosts();
        res.status(200).json(posts);
    } catch (error) {
        console.error("Error listing posts:", error.message);
        res.status(500).json({ error: "Failed to list posts." });
    }
}

/**
 * Creates a new post from a JSON payload.
 */
export async function createNewPost(req, res) {
    const newPost = req.body;
    if (!newPost || Object.keys(newPost).length === 0) {
        return res.status(400).json({ error: "Request body is empty." });
    }

    try {
        const createdPost = await createPost(newPost);
        res.status(201).json(createdPost);
    } catch (error) {
        console.error("Error creating post:", error.message);
        res.status(500).json({ error: "Failed to create post." });
    }
}

/**
 * Handles image upload, saves it with the generated ID, and creates the post record.
 */
export async function uploadImage(req, res) {
    if (!req.file) {
        return res.status(400).json({ error: "No image file uploaded." });
    }

    const newPost = {
        descricao: "",
        imgUrl: req.file.originalname,
        alt: ""
    };

    try {
        const createdPost = await createPost(newPost);
        const destinationPath = path.join("uploads", `${createdPost.insertedId}.png`);
        fs.renameSync(req.file.path, destinationPath);
        res.status(201).json(createdPost);
    } catch (error) {
        console.error("Error uploading image:", error.message);
        res.status(500).json({ error: "Failed to upload image." });
    }
}

/**
 * Generates an image description via Gemini and updates the corresponding post.
 */
export async function updateNewPost(req, res) {
    const { id } = req.params;
    const imagePath = path.join("uploads", `${id}.png`);

    if (!fs.existsSync(imagePath)) {
        return res.status(404).json({ error: "Image not found for this ID." });
    }

    try {
        const imageBuffer = fs.readFileSync(imagePath);
        const { description, filename } = await generateDescriptionWithGemini(imageBuffer);

        let finalFilename = `${id}.png`;
        if (filename) {
            const candidate = `${filename}.png`;
            const candidatePath = path.join("uploads", candidate);
            finalFilename = fs.existsSync(candidatePath)
                ? `${filename}_${id.slice(0, 4)}.png`
                : candidate;
            fs.renameSync(imagePath, path.join("uploads", finalFilename));
        }

        const post = {
            imgUrl: `http://localhost:3000/${finalFilename}`,
            descricao: description,
            alt: req.body?.alt || ""
        };

        const result = await updatePost(id, post);
        if (result.matchedCount === 0) {
            return res.status(404).json({ error: "Post not found." });
        }

        res.status(200).json(result);
    } catch (error) {
        console.error("Error updating post:", error.message);
        res.status(500).json({ error: "Failed to generate description or update post." });
    }
}

/**
 * Deletes a post and its associated image in uploads/.
 */
export async function removePost(req, res) {
    const { id } = req.params;

    try {
        const posts = await getAllPosts();
        const targetPost = posts.find((post) => post._id === id);

        const result = await deletePost(id);
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: "Post not found." });
        }

        const fileFromUrl = targetPost?.imgUrl?.split("/").pop();
        const imagePath = path.join("uploads", fileFromUrl || `${id}.png`);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        res.status(200).json(result);
    } catch (error) {
        console.error("Error deleting post:", error.message);
        res.status(500).json({ error: "Failed to delete post." });
    }
}
