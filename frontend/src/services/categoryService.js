
import api from "./api";

export const getAllCategories = () => {
    return api.get("/category/library");
};

export const getAllCategoriesWithStatus = () => {
    return api.get("/category/library/all");
};

export const getInactiveCategories = () => {
    return api.get("/category/library/inactive");
};

export const getCategoryById = (id) => {
    return api.get(`/category/library/${id}`);
};

export const createCategory = (categoryData) => {
    return api.post("/category/library", categoryData);
};

export const updateCategory = (id, categoryData) => {
    return api.put(`/category/library/${id}`, categoryData);
};

export const deleteCategory = (id) => {
    return api.delete(`/category/library/${id}`);
};

export const softDeleteCategory = (id) => {
    return api.patch(`/category/library/delete-soft/${id}`);
};

export const restoreCategory = (id) => {
    return api.patch(`/category/library/restore/${id}`);
};
