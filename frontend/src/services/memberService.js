import api from "./api";

// Fetch only active members
export const getActiveMembers = () => {
    return api.get("/member/library");
};

// Fetch active and inactive members
export const getAllMembers = () => {
    return api.get("/member/library/all");
};

// Fetch member by ID
export const getMemberById = (id) => {
    return api.get(`/member/library/${id}`);
};

// Create new member
export const createMember = (memberData) => {
    return api.post("/member/library", memberData);
};

// Update existing member
export const updateMember = (id, memberData) => {
    return api.put(`/member/library/${id}`, memberData);
};

// Deactivate member (Soft Delete)
export const softDeleteMember = (id) => {
    return api.patch(`/member/library/delete-soft/${id}`);
};

// Restore inactive member
export const restoreMember = (id) => {
    return api.patch(`/member/library/restore/${id}`);
};

// Permanently delete member
export const deleteMember = (id) => {
    return api.delete(`/member/library/${id}`);
};