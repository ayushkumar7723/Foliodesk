import './BookTable.css';

import {
    Pencil,
    Trash2,
    SearchX,
    Archive,
    RotateCcw
} from 'lucide-react';

function BookTable({
    books,
    statusFilter,
    onEdit,
    onArchive,
    onRestore,
    onDelete,
    processing
}) {

    return (

        <div className="book-table-container">

            <div className="book-table-header">

                <h2>
                    {statusFilter === "All"
                        ? "All Books"
                        : `${statusFilter} Books`}
                </h2>

                <span className="book-count">
                    {books.length} books found
                </span>

            </div>

            <table className="book-table">

                <thead>

                    <tr>
                        <th>Book Title</th>
                        <th>ISBN</th>
                        <th>Category</th>
                        <th>Total Copies</th>
                        <th>Available Copies</th>
                        <th>Availability</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>

                </thead>

                <tbody>

                    {books.map((book) => (

                        <tr key={book.id}>

                            <td>

                                <div className="book-title">
                                    {book.title}
                                </div>

                                <div className="book-author">
                                    {book.author}
                                </div>

                            </td>

                            <td>{book.isbn}</td>

                            <td>{book.categoryName}</td>

                            <td>{book.totalCopies}</td>

                            <td>{book.availableCopies}</td>

                            {/* Availability */}

                            <td>

                                {book.deleted === true ? (

                                    <span className="book-unavailable">
                                        —
                                    </span>

                                ) : (

                                    <span className={
                                        book.availableCopies > 0
                                            ? "book-status available"
                                            : "book-status out-of-stock"
                                    }>

                                        {book.availableCopies > 0
                                            ? "Available"
                                            : "Out of Stock"}

                                    </span>

                                )}

                            </td>

                            {/* Active or Inactive status */}

                            <td>

                                <span className={
                                    book.deleted === true
                                        ? "book-status inactive"
                                        : book.deleted === false
                                            ? "book-status active"
                                            : "book-status unknown"
                                }>

                                    {book.deleted === true
                                        ? "Inactive"
                                        : book.deleted === false
                                            ? "Active"
                                            : "Unknown"}

                                </span>

                            </td>

                            {/* Action buttons */}

                            <td>

                                <div className="book-actions">

                                    {book.deleted === false && (

                                        <>

                                            <button
                                                type="button"
                                                className="edit-btn"
                                                title="Edit book"
                                                aria-label={`Edit ${book.title}`}
                                                disabled={processing}
                                                onClick={() => onEdit(book)}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                className="archive-btn"
                                                title="Archive book"
                                                aria-label={`Archive ${book.title}`}
                                                disabled={processing}
                                                onClick={() => onArchive(book)}
                                            >
                                                <Archive size={17} />
                                            </button>

                                        </>

                                    )}

                                    {book.deleted === true && (

                                        <>

                                            <button
                                                type="button"
                                                className="restore-btn"
                                                title="Restore book"
                                                aria-label={`Restore ${book.title}`}
                                                disabled={processing}
                                                onClick={() => onRestore(book)}
                                            >
                                                <RotateCcw size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-btn"
                                                title="Permanently delete book"
                                                aria-label={`Delete ${book.title}`}
                                                disabled={processing}
                                                onClick={() => onDelete(book)}
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </>

                                    )}

                                </div>

                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

            {books.length === 0 && (

                <div className="empty-books">

                    <SearchX size={42} />

                    <h3>No books found</h3>

                    <p>
                        Try changing your search, category or status filter.
                    </p>

                </div>

            )}

        </div>

    );
}

export default BookTable;