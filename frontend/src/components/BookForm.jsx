
import { useState } from 'react';
import { X } from 'lucide-react';
import './BookForm.css';

function BookForm({ book, categories, onSave, onClose }) {

    const [formData, setFormData] = useState({
        title: book?.title ?? "",
        author: book?.author ?? "",
        isbn: book?.isbn ?? "",
        categoryId: book?.categoryId ?? "",
        totalCopies: book?.totalCopies ?? ""
    });

    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (saving) return;

        const totalCopies = Number(formData.totalCopies);
        const categoryId = Number(formData.categoryId);

        // Required field validation
        if (
            !formData.title.trim() ||
            !formData.author.trim() ||
            !formData.isbn.trim() ||
            !formData.categoryId
        ) {
            setError("Please fill in all fields.");
            return;
        }

        // Total copies validation
        if (!Number.isInteger(totalCopies) || totalCopies < 1) {
            setError("Total copies must be a positive integer.");
            return;
        }

        // Category validation
        if (!categories.some(
            (category) => category.id === categoryId
        )) {
            setError("Please select a valid category.");
            return;
        }

        // Borrowed copies validation
        const borrowedCopies = book
            ? book.totalCopies - book.availableCopies
            : 0;

        if (totalCopies < borrowedCopies) {
            setError(
                `Total copies cannot be less than ${borrowedCopies} borrowed copies.`
            );
            return;
        }

        // Prepare backend request DTO
        const bookData = {
            title: formData.title.trim(),
            author: formData.author.trim(),
            isbn: formData.isbn.trim(),
            totalCopies,
            categoryId
        };

        try {

            setSaving(true);
            setError("");

            await onSave(bookData);

        } catch (err) {

            setError(
                err.message || "Unable to save book."
            );

        } finally {

            setSaving(false);

        }
    };

    return (
        <div className="book-modal-overlay">

            <div
                className="book-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="book-form-title"
            >

                <div className="book-modal-header">

                    <h2 id="book-form-title">
                        {book ? "Edit Book" : "Add New Book"}
                    </h2>

                    <button
                        type="button"
                        className="modal-close-btn"
                        aria-label="Close form"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={22} />
                    </button>

                </div>

                <form onSubmit={handleSubmit}>

                    <div className="book-form-group">

                        <label htmlFor="title">
                            Book Title
                        </label>

                        <input
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter book title"
                            disabled={saving}
                            required
                        />

                    </div>

                    <div className="book-form-group">

                        <label htmlFor="author">
                            Author
                        </label>

                        <input
                            id="author"
                            name="author"
                            value={formData.author}
                            onChange={handleChange}
                            placeholder="Enter author name"
                            disabled={saving}
                            required
                        />

                    </div>

                    <div className="book-form-group">

                        <label htmlFor="isbn">
                            ISBN
                        </label>

                        <input
                            id="isbn"
                            name="isbn"
                            value={formData.isbn}
                            onChange={handleChange}
                            placeholder="Enter ISBN"
                            disabled={saving}
                            required
                        />

                    </div>

                    <div className="book-form-group">

                        <label htmlFor="categoryId">
                            Category
                        </label>

                        <select
                            id="categoryId"
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleChange}
                            disabled={saving}
                            required
                        >

                            <option value="">
                                Select Category
                            </option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div className="book-form-group">

                        <label htmlFor="totalCopies">
                            Total Copies
                        </label>

                        <input
                            id="totalCopies"
                            type="number"
                            name="totalCopies"
                            min="1"
                            step="1"
                            value={formData.totalCopies}
                            onChange={handleChange}
                            disabled={saving}
                            required
                        />

                    </div>

                    {error && (
                        <p
                            className="book-form-error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    <div className="book-modal-footer">

                        <button
                            type="button"
                            className="cancel-book-btn"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-book-btn"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : book
                                    ? "Save Changes"
                                    : "Add Book"
                            }
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default BookForm;
