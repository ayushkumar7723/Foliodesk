package com.example.library_management_project.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class ExtendBorrowRecordRequestDTO {
    @NotNull(message = "Extension days are required")
    @Min(value = 1, message = "Extension must be at least 1 day")
    @Max(value = 7, message = "Extension cannot be more than 7 days")
    private Integer extendByDays;

    public ExtendBorrowRecordRequestDTO() {
    }

    public Integer getExtendByDays() {
        return extendByDays;
    }

    public void setExtendByDays(Integer extendByDays) {
        this.extendByDays = extendByDays;
    }
}
