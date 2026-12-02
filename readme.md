# Gemini Description Generator

A Node.js + Express REST API for managing image posts, featuring image uploads with Multer and automatic image description generation using the Google Gemini API.

![Descrição da imagem](uploads/image.png)

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express
- **File Uploads:** Multer
- **AI Integration:** `@google/generative-ai` (Google Gemini)
- **Database:** MongoDB (with local JSON fallback in `src/data/posts.json`)
- **CORS:** `cors`

## Project Structure

```text
backend-gemini/
├── server.js                  # Application entry point (port 3000)
├── ROADMAP.md                 # Planned updates & MongoDB migration notes
├── public/                    # Web interface (Gemini-style UI)
│   ├── index.html
│   ├── css/styles.css
│   └── js/app.js
├── src/
│   ├── config/dbConfig.js     # MongoDB connection helper
│   ├── controllers/           # Route handlers
│   ├── data/posts.json        # Local JSON storage (when MongoDB is disabled)
│   ├── models/postsModel.js   # Data access layer (JSON / MongoDB)
│   ├── routes/postsRoutes.js  # API route definitions
│   └── services/              # Google Gemini service
└── uploads/                   # Uploaded and static image files
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   STRING_CONEXAO=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   GEMINI_API_KEY=your_gemini_api_key
   ```
   > **Note:** By default, `src/models/postsModel.js` uses `src/data/posts.json` so you can run the API without a MongoDB instance. Uncomment the MongoDB section in `src/models/postsModel.js` when you are ready to connect a real database.

3. **Run the server:**
   ```bash
   npm run dev
   ```
   The server will listen on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/posts` | List all posts |
| `POST` | `/posts` | Create a new post (JSON body) |
| `POST` | `/upload` | Upload an image (`multipart/form-data`, field `imagem`) |
| `PUT` | `/upload/:id` | Generate a description with Gemini and update a post |
| `DELETE` | `/posts/:id` | Delete a post and its uploaded image |
