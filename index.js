const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/libraryDB")
.then(() => console.log("Database connected ✅"))
.catch(() => console.log("Database connection failed ❌"));

// Book Schema
const bookSchema = new mongoose.Schema({
  title: String,
  author: String,
  category: String,
  publishedYear: Number,
  availableCopies: {
    type: Number,
    min: 0
  }
});

const Book = mongoose.model("Book", bookSchema);

// ---------------- CREATE ----------------

// Insert Book
app.post("/books", async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch {
    res.status(400).json({ message: "Invalid data" });
  }
});

// ---------------- READ ----------------

// All books
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

// Books by category
app.get("/books/category/:category", async (req, res) => {
  const books = await Book.find({ category: req.params.category });
  res.json(books);
});

// Books after 2015
app.get("/books/after/2015", async (req, res) => {
  const books = await Book.find({ publishedYear: { $gt: 2015 } });
  res.json(books);
});

// ---------------- UPDATE ----------------

// Update copies
app.put("/books/:id/copies", async (req, res) => {
  const { change } = req.body;

  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });

  if (book.availableCopies + change < 0) {
    return res.status(400).json({ message: "Negative stock not allowed" });
  }

  book.availableCopies += change;
  await book.save();
  res.json(book);
});

// Change category
app.put("/books/:id/category", async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { category: req.body.category },
    { new: true }
  );

  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
});

// ---------------- DELETE ----------------

// Delete if copies = 0
app.delete("/books/:id", async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: "Book not found" });

  if (book.availableCopies > 0) {
    return res.status(400).json({ message: "Cannot delete book with available copies" });
  }

  await Book.findByIdAndDelete(req.params.id);
  res.json({ message: "Book deleted successfully" });
});

// Server
app.listen(3000, () => {
  console.log("Server running on port 3000 🚀");
});
