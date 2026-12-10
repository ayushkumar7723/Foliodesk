package com.example.library_management_project.dto;

import java.util.List;

public class BorrowRecordListResponseDTO {
    private String message;
    private List<CreateBorrowRecordResponseDTO> data;

    public BorrowRecordListResponseDTO() {
    }

    public BorrowRecordListResponseDTO(String message, List<CreateBorrowRecordResponseDTO> data) {
        this.message = message;
        this.data = data;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<CreateBorrowRecordResponseDTO> getData() {
        return data;
    }

    public void setData(List<CreateBorrowRecordResponseDTO> data) {
        this.data = data;
    }
}
