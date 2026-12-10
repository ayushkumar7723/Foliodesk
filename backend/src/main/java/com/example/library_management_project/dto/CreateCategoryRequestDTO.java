package com.example.library_management_project.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateCategoryRequestDTO {

    @NotBlank(message = "Name is required")
    private String name;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
