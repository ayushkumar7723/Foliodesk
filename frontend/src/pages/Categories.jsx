
import { useState, useEffect, useCallback } from 'react';

import {
    Plus,
    Search,
    Layers,
    Pencil,
    Trash2,
    X,
    SearchX,
    RotateCcw,
    Archive,
    CheckCircle
} from 'lucide-react';

import {
    getAllCategoriesWithStatus,
    createCategory,
    updateCategory,
    deleteCategory,
    softDeleteCategory,
    restoreCategory
} from '../services/categoryService';

import './Categories.css';

function Categories() {

    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryName, setCategoryName] = useState("");

    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);
    const [processing, setProcessing] = useState(false);

    const busy = saving || processing || loading;

    // Fetch all categories from backend

    const fetchCategories = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            const response = await getAllCategoriesWithStatus();

            setCategories(response.data);

        } catch (err) {

            console.error("Failed to fetch categories:", err);
            setError("Unable to load categories.");

        } finally {

            setLoading(false);

        }

    }, []);

    useEffect(() => {

        fetchCategories();

    }, [fetchCategories]);


    // Category statistics

    const totalCategories = categories.length;

    const activeCategories = categories.filter(
        category => category.deleted === false
    ).length;

    const inactiveCategories = categories.filter(
        category => category.deleted === true
    ).length;


    // Search and status filtering

    const filteredCategories = categories.filter(category => {

        const matchesSearch = (category.name ?? "")
            .toLowerCase()
            .includes(searchTerm.trim().toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            (statusFilter === "Active" && category.deleted === false) ||
            (statusFilter === "Inactive" && category.deleted === true);

        return matchesSearch && matchesStatus;

    });


    // Extract backend error

    const getErrorMessage = (err, fallback) => {

        const data = err.response?.data;

        if (typeof data === "string" && data.trim()) {
            return data;
        }

        return data?.message || data?.detail || fallback;

    };


    // Open Add Category form

    const handleAddCategory = () => {

        setEditingCategory(null);
        setCategoryName("");
        setFormError("");
        setActionError("");
        setSuccess("");
        setShowForm(true);

    };


    // Open Edit Category form

    const handleEditCategory = (category) => {

        setEditingCategory(category);
        setCategoryName(category.name);
        setFormError("");
        setActionError("");
        setSuccess("");
        setShowForm(true);

    };


    // Close form

    const handleCloseForm = () => {

        setShowForm(false);
        setEditingCategory(null);
        setCategoryName("");
        setFormError("");

    };


    // Create or update category

    const handleSaveCategory = async (e) => {

        e.preventDefault();

        if (busy) return;

        const name = categoryName.trim();

        if (!name) {

            setFormError("Category name is required.");
            return;

        }

        const duplicate = categories.some(category =>

            category.deleted === false &&
            category.name?.toLowerCase() === name.toLowerCase() &&
            category.id !== editingCategory?.id

        );

        if (duplicate) {

            setFormError("An active category with this name already exists.");
            return;

        }

        try {

            setSaving(true);
            setFormError("");

            const categoryData = { name };

            if (editingCategory) {

                await updateCategory(
                    editingCategory.id,
                    categoryData
                );

                setSuccess("Category updated successfully.");

            } else {

                await createCategory(categoryData);

                setSearchTerm("");
                setStatusFilter("All");

                setSuccess("Category created successfully.");

            }

            handleCloseForm();

            await fetchCategories();

        } catch (err) {

            setFormError(
                getErrorMessage(err, "Unable to save category.")
            );

        } finally {

            setSaving(false);

        }

    };


    // Perform category actions

    const handleCategoryAction = async (category, action) => {

        if (busy) return;

        const actions = {

            deactivate: {
                request: softDeleteCategory,
                confirmation:
                    `Are you sure you want to deactivate "${category.name}"?`,
                success: "Category deactivated successfully.",
                failure:
                    "Unable to deactivate category. It may be associated with active books."
            },

            restore: {
                request: restoreCategory,
                confirmation: null,
                success: "Category restored successfully.",
                failure: "Unable to restore category."
            },

            delete: {
                request: deleteCategory,
                confirmation:
                    `Permanently delete "${category.name}"? This action cannot be undone.`,
                success: "Category permanently deleted.",
                failure:
                    "Unable to permanently delete category. It may be associated with existing books."
            }

        };

        const selectedAction = actions[action];

        if (!selectedAction) return;

        if (
            selectedAction.confirmation &&
            !window.confirm(selectedAction.confirmation)
        ) {
            return;
        }

        try {

            setProcessing(true);
            setActionError("");
            setSuccess("");

            await selectedAction.request(category.id);

            setSuccess(selectedAction.success);

            await fetchCategories();

        } catch (err) {

            console.error("Category action failed:", err);

            setActionError(
                getErrorMessage(err, selectedAction.failure)
            );

        } finally {

            setProcessing(false);

        }

    };


    // Statistics cards data

    const stats = [

        {
            label: "Total Categories",
            value: totalCategories,
            icon: Layers,
            type: "total"
        },

        {
            label: "Active Categories",
            value: activeCategories,
            icon: CheckCircle,
            type: "active"
        },

        {
            label: "Inactive Categories",
            value: inactiveCategories,
            icon: Archive,
            type: "inactive"
        }

    ];


    return (

        <div className="categories-page">

            {/* Page Header */}

            <div className="categories-header">

                <div>

                    <h1>Categories Management</h1>

                    <p>
                        Organize and manage your library's book categories.
                    </p>

                </div>

                <button
                    type="button"
                    className="add-category-btn"
                    onClick={handleAddCategory}
                    disabled={busy || Boolean(error)}
                >

                    <Plus size={20} />

                    Add Category

                </button>

            </div>


            {/* Statistics Cards */}

            <div className="category-stats">

                {stats.map(({ label, value, icon: Icon, type }) => (

                    <div
                        className="category-stat-card"
                        key={type}
                    >

                        <div className={`category-stat-icon ${type}`}>

                            <Icon size={26} />

                        </div>

                        <div>

                            <p>{label}</p>

                            <h2>
                                {loading || error ? "—" : value}
                            </h2>

                        </div>

                    </div>

                ))}

            </div>


            {/* Success Message */}

            {success && (

                <div
                    className="category-notification success"
                    role="status"
                >

                    <CheckCircle size={20} />

                    <span>{success}</span>

                    <button
                        type="button"
                        aria-label="Dismiss success message"
                        onClick={() => setSuccess("")}
                    >

                        <X size={18} />

                    </button>

                </div>

            )}


            {/* Action Error Message */}

            {actionError && (

                <div
                    className="category-notification failure"
                    role="alert"
                >

                    <span>{actionError}</span>

                    <button
                        type="button"
                        aria-label="Dismiss error message"
                        onClick={() => setActionError("")}
                    >

                        <X size={18} />

                    </button>

                </div>

            )}


            {/* Search and Filters */}

            <div className="categories-toolbar">

                <div className="category-search">

                    <Search size={20} />

                    <input
                        type="search"
                        placeholder="Search categories..."
                        aria-label="Search categories"
                        value={searchTerm}
                        onChange={(e) =>
                            setSearchTerm(e.target.value)
                        }
                    />

                </div>


                <div className="category-filters">

                    {["All", "Active", "Inactive"].map(status => (

                        <button
                            type="button"
                            key={status}
                            className={`category-filter-btn ${
                                statusFilter === status
                                    ? "selected"
                                    : ""
                            }`}
                            aria-pressed={statusFilter === status}
                            onClick={() => setStatusFilter(status)}
                        >

                            {status}

                        </button>

                    ))}

                </div>

            </div>


            {/* Categories Table */}

            <div className="categories-table-card">

                <div className="categories-table-header">

                    <h2>
                        {statusFilter === "All"
                            ? "All Categories"
                            : `${statusFilter} Categories`}
                    </h2>

                    {!loading && !error && (

                        <span>
                            {filteredCategories.length} categories found
                        </span>

                    )}

                </div>


                {loading ? (

                    <p className="category-state-message">
                        Loading categories...
                    </p>

                ) : error ? (

                    <div className="category-state-message">

                        <p className="category-error" role="alert">
                            {error}
                        </p>

                        <button
                            type="button"
                            className="add-category-btn"
                            onClick={fetchCategories}
                        >
                            Retry
                        </button>

                    </div>

                ) : filteredCategories.length === 0 ? (

                    <div className="category-empty-state">

                        <SearchX size={45} />

                        <h3>No categories found</h3>

                        <p>
                            Try a different search or category filter.
                        </p>

                    </div>

                ) : (

                    <div className="categories-table-wrapper">

                        <table className="categories-table">

                            <thead>

                                <tr>
                                    <th>Category ID</th>
                                    <th>Category Name</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredCategories.map(category => (

                                    <tr key={category.id}>

                                        <td>#{category.id}</td>

                                        <td>

                                            <div className="category-name-cell">

                                                <div className="category-row-icon">

                                                    <Layers size={19} />

                                                </div>

                                                <strong>
                                                    {category.name}
                                                </strong>

                                            </div>

                                        </td>


                                        <td>

                                            <span
                                                className={
                                                    category.deleted
                                                        ? "category-inactive-badge"
                                                        : "category-active-badge"
                                                }
                                            >

                                                <span className="category-status-dot" />

                                                {category.deleted
                                                    ? "Inactive"
                                                    : "Active"}

                                            </span>

                                        </td>


                                        <td>

                                            <div className="category-actions">

                                                {!category.deleted ? (

                                                    <>

                                                        {/* Edit */}

                                                        <button
                                                            type="button"
                                                            className="category-edit-btn"
                                                            title="Edit category"
                                                            aria-label={`Edit ${category.name}`}
                                                            disabled={busy}
                                                            onClick={() =>
                                                                handleEditCategory(category)
                                                            }
                                                        >

                                                            <Pencil size={18} />

                                                        </button>


                                                        {/* Deactivate */}

                                                        <button
                                                            type="button"
                                                            className="category-archive-btn"
                                                            title="Deactivate category"
                                                            aria-label={`Deactivate ${category.name}`}
                                                            disabled={busy}
                                                            onClick={() =>
                                                                handleCategoryAction(
                                                                    category,
                                                                    "deactivate"
                                                                )
                                                            }
                                                        >

                                                            <Archive size={18} />

                                                        </button>

                                                    </>

                                                ) : (

                                                    <>

                                                        {/* Restore */}

                                                        <button
                                                            type="button"
                                                            className="category-restore-btn"
                                                            title="Restore category"
                                                            aria-label={`Restore ${category.name}`}
                                                            disabled={busy}
                                                            onClick={() =>
                                                                handleCategoryAction(
                                                                    category,
                                                                    "restore"
                                                                )
                                                            }
                                                        >

                                                            <RotateCcw size={18} />

                                                        </button>


                                                        {/* Permanent Delete */}

                                                        <button
                                                            type="button"
                                                            className="category-delete-btn"
                                                            title="Permanently delete category"
                                                            aria-label={`Permanently delete ${category.name}`}
                                                            disabled={busy}
                                                            onClick={() =>
                                                                handleCategoryAction(
                                                                    category,
                                                                    "delete"
                                                                )
                                                            }
                                                        >

                                                            <Trash2 size={18} />

                                                        </button>

                                                    </>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>


            {/* Add and Edit Category Modal */}

            {showForm && (

                <div className="category-modal-overlay">

                    <div
                        className="category-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="category-form-title"
                    >

                        <div className="category-modal-header">

                            <h2 id="category-form-title">

                                {editingCategory
                                    ? "Edit Category"
                                    : "Add New Category"}

                            </h2>

                            <button
                                type="button"
                                className="category-close-btn"
                                aria-label="Close form"
                                disabled={saving}
                                onClick={handleCloseForm}
                            >

                                <X size={22} />

                            </button>

                        </div>


                        <form onSubmit={handleSaveCategory}>

                            <div className="category-form-group">

                                <label htmlFor="categoryName">
                                    Category Name
                                </label>

                                <input
                                    id="categoryName"
                                    type="text"
                                    placeholder="Enter category name"
                                    value={categoryName}
                                    disabled={saving}
                                    onChange={(e) => {

                                        setCategoryName(e.target.value);
                                        setFormError("");

                                    }}
                                    required
                                    autoFocus
                                />

                            </div>


                            {formError && (

                                <p
                                    className="category-form-error"
                                    role="alert"
                                >
                                    {formError}
                                </p>

                            )}


                            <div className="category-modal-footer">

                                <button
                                    type="button"
                                    className="category-cancel-btn"
                                    disabled={saving}
                                    onClick={handleCloseForm}
                                >

                                    Cancel

                                </button>

                                <button
                                    type="submit"
                                    className="category-save-btn"
                                    disabled={saving}
                                >

                                    {saving
                                        ? "Saving..."
                                        : editingCategory
                                            ? "Save Changes"
                                            : "Add Category"}

                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Categories;
