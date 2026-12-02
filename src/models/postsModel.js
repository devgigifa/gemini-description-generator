import 'dotenv/config';
import fs from "fs";
import path from "path";
import crypto from "crypto";

// ============================================================================
// DATABASE CONNECTION (MongoDB)
// Uncomment the lines below when connecting a real MongoDB instance
// and set STRING_CONEXAO in your .env file.
// ============================================================================
// import { ObjectId } from "mongodb";
// import connectToDatabase from "../config/dbConfig.js";
// const connection = await connectToDatabase(process.env.STRING_CONEXAO);

const postsFilePath = path.resolve("src/data/posts.json");

function readPostsFromJson() {
    if (!fs.existsSync(postsFilePath)) {
        fs.mkdirSync(path.dirname(postsFilePath), { recursive: true });
        fs.writeFileSync(postsFilePath, "[]", "utf-8");
    }
    const content = fs.readFileSync(postsFilePath, "utf-8");
    return JSON.parse(content || "[]");
}

function savePostsToJson(posts) {
    fs.writeFileSync(postsFilePath, JSON.stringify(posts, null, 2), "utf-8");
}

export async function getAllPosts() {
    // --- MongoDB version ---
    // const db = connection.db("imersao-instabytes");
    // const collection = db.collection("posts");
    // return collection.find().toArray();

    return readPostsFromJson();
}

export async function createPost(newPost) {
    // --- MongoDB version ---
    // const db = connection.db("imersao-instabytes");
    // const collection = db.collection("posts");
    // return collection.insertOne(newPost);

    const posts = readPostsFromJson();
    const id = crypto.randomBytes(12).toString("hex");
    const postWithId = { _id: id, ...newPost };
    posts.push(postWithId);
    savePostsToJson(posts);
    return { acknowledged: true, insertedId: id };
}

export async function updatePost(id, updatedFields) {
    // --- MongoDB version ---
    // const db = connection.db("imersao-instabytes");
    // const collection = db.collection("posts");
    // const objectId = ObjectId.createFromHexString(id);
    // return collection.updateOne({ _id: new ObjectId(objectId) }, { $set: updatedFields });

    const posts = readPostsFromJson();
    const index = posts.findIndex((post) => post._id === id);
    if (index === -1) {
        return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };
    }
    posts[index] = { ...posts[index], ...updatedFields };
    savePostsToJson(posts);
    return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
}

export async function deletePost(id) {
    // --- MongoDB version ---
    // const db = connection.db("imersao-instabytes");
    // const collection = db.collection("posts");
    // const objectId = ObjectId.createFromHexString(id);
    // return collection.deleteOne({ _id: new ObjectId(objectId) });

    const posts = readPostsFromJson();
    const filtered = posts.filter((post) => post._id !== id);
    if (filtered.length === posts.length) {
        return { acknowledged: true, deletedCount: 0 };
    }
    savePostsToJson(filtered);
    return { acknowledged: true, deletedCount: 1 };
}
