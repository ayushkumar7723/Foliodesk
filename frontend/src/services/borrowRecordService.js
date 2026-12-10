import api from "./api";

const BASE_URL = "/borrowRecord/library";

export const getAllBorrowRecords = () =>
    api.get(BASE_URL);

export const getBorrowRecordById = (id) =>
    api.get(`${BASE_URL}/${id}`);

export const createBorrowRecord = (data) =>
    api.post(BASE_URL, data);

export const returnBook = (id) =>
    api.patch(`${BASE_URL}/return/${id}`);

export const extendBorrowRecord = (id, extendByDays) =>
    api.patch(`${BASE_URL}/extend/${id}`, {
        extendByDays
    });

export const softDeleteBorrowRecord = (id) =>
    api.patch(`${BASE_URL}/delete-soft/${id}`);

export const deleteBorrowRecord = (id) =>
    api.delete(`${BASE_URL}/${id}`);