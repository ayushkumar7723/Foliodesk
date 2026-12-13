import api from "./api";

export const getAllBooks = () => {
    return api.get("/book/library");
};

export const getAllBooksIncludingDeleted = () => {
    return api.get("/book/library/all");
};

export const getBookById = (id) => {
    return api.get(`/book/library/${id}`);
};

export const createBook = (bookData) => {
    return api.post("/book/library", bookData);
};

export const updateBook = (id, bookData) => {
    return api.put(`/book/library/${id}`, bookData);
};

export const deleteBook = (id) => {
    return api.delete(`/book/library/${id}`);
};

export const softDeleteBook = (id) => {
    return api.patch(`/book/library/delete-soft/${id}`);
};

export const restoreBook = (id) => {
    return api.patch(`/book/library/restore/${id}`);
};