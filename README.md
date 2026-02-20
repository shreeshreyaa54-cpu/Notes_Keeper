# Notes Keeper API

A fullstack Notes Keeper application with CRUD REST API built using **Node.js**, **Express**, and **SQLite**.

## Features

- Create, Read, Update, and Delete notes
- RESTful API endpoints
- Clean frontend UI with HTML, CSS, and JavaScript
- SQLite database for persistent storage

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** SQLite (via better-sqlite3)
- **Frontend:** HTML, CSS, JavaScript
- **Other:** CORS, UUID

## Project Structure

```
├── controllers/
│   └── notesController.js   # Request handlers for notes
├── db/
│   └── database.js           # Database connection and setup
├── public/
│   ├── index.html             # Frontend UI
│   ├── css/style.css          # Styles
│   └── js/app.js              # Client-side JavaScript
├── routes/
│   └── notes.js               # API route definitions
├── server.js                  # Entry point
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/notes-keeper-api.git
   cd notes-keeper-api
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open your browser and visit:
   ```
   http://localhost:3000
   ```

## API Endpoints

| Method | Endpoint      | Description         |
|--------|---------------|---------------------|
| GET    | `/notes`      | Get all notes       |
| POST   | `/notes`      | Create a new note   |
| PUT    | `/notes/:id`  | Update a note by ID |
| DELETE | `/notes/:id`  | Delete a note by ID |

## License

ISC
