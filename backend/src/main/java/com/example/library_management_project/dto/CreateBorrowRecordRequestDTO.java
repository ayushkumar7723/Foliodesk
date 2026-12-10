package com.example.library_management_project.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class CreateBorrowRecordRequestDTO {
    @NotNull(message = "Book ID is required")
    @Min(value = 1, message = "Book ID must be greater than 0")
    private Long bookId;

    @NotNull(message = "Member ID is required")
    @Min(value = 1, message = "Member ID must be greater than 0")
    private Long memberId;

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public Long getMemberId() {
        return memberId;
    }

    public void setMemberId(Long memberId) {
        this.memberId = memberId;
    }
}
