import api from "./api";

// Get active books only
export const getAllBooks = () => {
    return api.get("/book/library");
};

// Get active and archived books
export const getAllBooksIncludingDeleted = () => {
    return api.get("/book/library/all");
};

// Get book by ID
export const getBookById = (id) => {
    return api.get(`/book/library/${id}`);
};

// Create book
export const createBook = (bookData) => {
    return api.post("/book/library", bookData);
};

// Update book
export const updateBook = (id, bookData) => {
    return api.put(`/book/library/${id}`, bookData);
};

// Permanently delete book
export const deleteBook = (id) => {
    return api.delete(`/book/library/${id}`);
};

// Archive book
export const softDeleteBook = (id) => {
    return api.patch(`/book/library/delete-soft/${id}`);
};

// Restore archived book
export const restoreBook = (id) => {
    return api.patch(`/book/library/restore/${id}`);
};