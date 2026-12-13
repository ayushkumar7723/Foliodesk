import api from "./api";

export const getActiveMembers = () => {
    return api.get("/member/library");
};

export const getAllMembers = () => {
    return api.get("/member/library/all");
};

export const getMemberById = (id) => {
    return api.get(`/member/library/${id}`);
};

export const createMember = (memberData) => {
    return api.post("/member/library", memberData);
};

export const updateMember = (id, memberData) => {
    return api.put(`/member/library/${id}`, memberData);
};

export const softDeleteMember = (id) => {
    return api.patch(`/member/library/delete-soft/${id}`);
};

export const restoreMember = (id) => {
    return api.patch(`/member/library/restore/${id}`);
};

export const deleteMember = (id) => {
    return api.delete(`/member/library/${id}`);
};