
import api from "./api";

// Get active categories only
export const getAllCategories = () => {
    return api.get("/category/library");
};

// Get active and inactive categories
export const getAllCategoriesWithStatus = () => {
    return api.get("/category/library/all");
};

// Get inactive categories only
export const getInactiveCategories = () => {
    return api.get("/category/library/inactive");
};

// Get category by ID
export const getCategoryById = (id) => {
    return api.get(`/category/library/${id}`);
};

// Create category
export const createCategory = (categoryData) => {
    return api.post("/category/library", categoryData);
};

// Update category
export const updateCategory = (id, categoryData) => {
    return api.put(`/category/library/${id}`, categoryData);
};

// Permanently delete category
export const deleteCategory = (id) => {
    return api.delete(`/category/library/${id}`);
};

// Deactivate category
export const softDeleteCategory = (id) => {
    return api.patch(`/category/library/delete-soft/${id}`);
};

// Restore category
export const restoreCategory = (id) => {
    return api.patch(`/category/library/restore/${id}`);
};
