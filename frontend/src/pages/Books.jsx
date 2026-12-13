import { useState, useEffect, useCallback } from 'react';
import {
    Plus,
    Search,
    BookOpen,
    CheckCircle2,
    Archive
} from 'lucide-react';

import './Books.css';

import BookTable from '../components/BookTable';
import BookForm from '../components/BookForm';

import {
    getAllBooksIncludingDeleted,
    createBook,
    updateBook,
    deleteBook,
    softDeleteBook,
    restoreBook
} from '../services/bookService';

import {
    getAllCategories
} from '../services/categoryService';

function Books() {

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [editingBook, setEditingBook] = useState(null);

    const [books, setBooks] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchData = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            const [booksResponse, categoriesResponse] =
                await Promise.all([
                    getAllBooksIncludingDeleted(),
                    getAllCategories()
                ]);

            setBooks(booksResponse.data);
            setCategories(categoriesResponse.data);

        } catch (err) {

            console.error("Failed to fetch library data:", err);

            setError(
                "Unable to load library data. Please check your backend connection."
            );

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const totalBooks = books.length;

    const activeBooks = books.filter(
        (book) => book.deleted === false
    ).length;

    const inactiveBooks = books.filter(
        (book) => book.deleted === true
    ).length;

    const filterCategories = Array.from(
        new Map([
            ...books
                .filter((book) => book.categoryId != null)
                .map((book) => [
                    String(book.categoryId),
                    {
                        id: book.categoryId,
                        name: book.categoryName
                    }
                ]),
            ...categories.map((category) => [
                String(category.id),
                category
            ])
        ]).values()
    );

    const filteredBooks = books.filter((book) => {

        const query = searchTerm.trim().toLowerCase();

        const matchesSearch =
            (book.title ?? "").toLowerCase().includes(query) ||
            (book.author ?? "").toLowerCase().includes(query) ||
            String(book.isbn ?? "").toLowerCase().includes(query);

        const matchesCategory =
            selectedCategory === "All" ||
            String(book.categoryId) === selectedCategory;

        const matchesStatus =
            statusFilter === "All" ||
            (statusFilter === "Active" && book.deleted === false) ||
            (statusFilter === "Inactive" && book.deleted === true);

        return matchesSearch &&
            matchesCategory &&
            matchesStatus;
    });

    const getErrorMessage = (err, fallback) => {

        const responseData = err.response?.data;

        if (typeof responseData === "string") {
            return responseData;
        }

        return responseData?.message || fallback;
    };

    const clearMessages = () => {
        setSuccess("");
        setActionError("");
    };

    const handleAddBook = () => {

        clearMessages();

        setEditingBook(null);
        setShowForm(true);
    };

    const handleEditBook = (book) => {

        if (processing || book.deleted !== false) return;

        clearMessages();

        setEditingBook(book);
        setShowForm(true);
    };

    const handleCloseForm = () => {

        setShowForm(false);
        setEditingBook(null);
    };

    const handleSaveBook = async (bookData) => {

        clearMessages();

        const duplicateISBN = books.some(
            (book) =>
                String(book.isbn ?? "").trim() ===
                String(bookData.isbn ?? "").trim() &&
                book.id !== editingBook?.id
        );

        if (duplicateISBN) {
            throw new Error(
                "A book with this ISBN already exists. Check archived books as well."
            );
        }

        try {

            if (editingBook) {

                await updateBook(editingBook.id, bookData);

                setSuccess("Book updated successfully.");

            } else {

                await createBook(bookData);

                setSuccess("Book added successfully.");

                setSearchTerm("");
                setSelectedCategory("All");
                setStatusFilter("Active");
            }

        } catch (err) {

            console.error("Failed to save book:", err);

            throw new Error(
                getErrorMessage(
                    err,
                    "Unable to save book. Please try again."
                )
            );
        }

        handleCloseForm();

        await fetchData();
    };

    const performBookAction = async (
        request,
        successMessage,
        fallbackMessage
    ) => {

        clearMessages();

        try {

            setProcessing(true);

            await request();

            setSuccess(successMessage);

            await fetchData();

        } catch (err) {

            console.error("Book operation failed:", err);

            setActionError(
                getErrorMessage(err, fallbackMessage)
            );

        } finally {

            setProcessing(false);
        }
    };

    const handleArchiveBook = async (book) => {

        if (processing || book.deleted !== false) return;

        clearMessages();

        if (book.availableCopies !== book.totalCopies) {

            setActionError(
                "Cannot archive a book with outstanding borrowed copies. Return all copies first."
            );

            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to archive "${book.title}"?`
        );

        if (!confirmed) return;

        await performBookAction(
            () => softDeleteBook(book.id),
            `"${book.title}" archived successfully.`,
            "Unable to archive book. Please try again."
        );
    };

    const handleRestoreBook = async (book) => {

        if (processing || book.deleted !== true) return;

        const confirmed = window.confirm(
            `Are you sure you want to restore "${book.title}"?`
        );

        if (!confirmed) return;

        await performBookAction(
            () => restoreBook(book.id),
            `"${book.title}" restored successfully.`,
            "Unable to restore book. Please try again."
        );
    };

    const handleDeleteBook = async (book) => {

        if (processing) return;

        clearMessages();

        if (book.deleted !== true) {

            setActionError(
                "Archive the book before permanently deleting it."
            );

            return;
        }

        if (book.availableCopies !== book.totalCopies) {

            setActionError(
                "Cannot delete a book with outstanding borrowed copies."
            );

            return;
        }

        const confirmed = window.confirm(
            `Permanently delete "${book.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        await performBookAction(
            () => deleteBook(book.id),
            `"${book.title}" permanently deleted.`,
            "Unable to delete book. Please try again."
        );
    };

    const displayCount = (value) =>
        loading || error ? "—" : value;

    return (

        <div className="books-page">

            <div className="books-header">

                <div>
                    <h1>Books Management</h1>

                    <p>
                        Manage and monitor your library's book inventory.
                    </p>
                </div>

                <button
                    type="button"
                    className="add-book-btn"
                    onClick={handleAddBook}
                    disabled={
                        loading ||
                        processing ||
                        Boolean(error) ||
                        categories.length === 0
                    }
                >
                    <Plus size={20} />
                    Add Book
                </button>

            </div>

            {}

            <div className="books-stats">

                <div className="books-stat-card">

                    <div className="books-stat-header">
                        <span>Total Books</span>
                        <BookOpen
                            size={22}
                            className="books-total-icon"
                        />
                    </div>

                    <h2>{displayCount(totalBooks)}</h2>

                </div>

                <div className="books-stat-card">

                    <div className="books-stat-header">
                        <span>Active Books</span>
                        <CheckCircle2
                            size={22}
                            className="books-active-icon"
                        />
                    </div>

                    <h2>{displayCount(activeBooks)}</h2>

                </div>

                <div className="books-stat-card">

                    <div className="books-stat-header">
                        <span>Inactive Books</span>
                        <Archive
                            size={22}
                            className="books-inactive-icon"
                        />
                    </div>

                    <h2>{displayCount(inactiveBooks)}</h2>

                </div>

            </div>

            {}

            {success && (
                <div
                    className="books-message books-success"
                    role="status"
                >
                    {success}
                </div>
            )}

            {actionError && (
                <div
                    className="books-message books-error"
                    role="alert"
                >
                    {actionError}
                </div>
            )}

            {}

            <div className="books-toolbar">

                <div className="book-search">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Search by title, author or ISBN..."
                        aria-label="Search books"
                        value={searchTerm}
                        onChange={(e) =>
                            setSearchTerm(e.target.value)
                        }
                    />

                </div>

                <select
                    className="category-filter"
                    aria-label="Filter by category"
                    value={selectedCategory}
                    onChange={(e) =>
                        setSelectedCategory(e.target.value)
                    }
                >

                    <option value="All">
                        All Categories
                    </option>

                    {filterCategories.map((category) => (

                        <option
                            key={category.id}
                            value={category.id}
                        >
                            {category.name}
                        </option>

                    ))}

                </select>

            </div>

            {}

            <div className="books-status-tabs">

                {["All", "Active", "Inactive"].map((status) => (

                    <button
                        key={status}
                        type="button"
                        className={`books-tab ${
                            statusFilter === status ? "active" : ""
                        }`}
                        aria-pressed={statusFilter === status}
                        onClick={() => setStatusFilter(status)}
                    >
                        {status}
                    </button>

                ))}

            </div>

            {}

            {loading ? (

                <p className="books-loading">
                    Loading books...
                </p>

            ) : error ? (

                <div className="books-load-error">

                    <p role="alert">{error}</p>

                    <button
                        type="button"
                        className="add-book-btn"
                        onClick={fetchData}
                    >
                        Retry
                    </button>

                </div>

            ) : (

                <BookTable
                    books={filteredBooks}
                    statusFilter={statusFilter}
                    onEdit={handleEditBook}
                    onArchive={handleArchiveBook}
                    onRestore={handleRestoreBook}
                    onDelete={handleDeleteBook}
                    processing={processing}
                />

            )}

            {}

            {showForm && (

                <BookForm
                    book={editingBook}
                    categories={categories}
                    onSave={handleSaveBook}
                    onClose={handleCloseForm}
                />

            )}

        </div>
    );
}

export default Books;