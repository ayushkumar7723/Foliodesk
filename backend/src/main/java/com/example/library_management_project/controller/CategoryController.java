package com.example.library_management_project.controller;

import com.example.library_management_project.dto.*;
import com.example.library_management_project.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/category/library")
public class CategoryController {

    private CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @PostMapping
    public ResponseEntity<CreateCategoryResponseDTO> createCategory(
            @Valid @RequestBody CreateCategoryRequestDTO categoryRequestDTO) {
        CreateCategoryResponseDTO createdCategory = categoryService.createCategory(categoryRequestDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdCategory);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CreateCategoryResponseDTO> getCategory(@PathVariable Long id) {
        CreateCategoryResponseDTO categoryResp = categoryService.getCategory(id);

        return ResponseEntity.ok(categoryResp);


    }

    @GetMapping
    public ResponseEntity <List<CreateCategoryResponseDTO>> getallCategory() {
        List<CreateCategoryResponseDTO> categoryList = categoryService.getallCategory();

        return ResponseEntity.ok(categoryList);
    }

    @GetMapping("/all")
    public ResponseEntity<List<CategoryStatusResponseDTO>> getAllCategoriesWithStatus() {

        return ResponseEntity.ok(
                categoryService.getAllCategoriesWithStatus()
        );
    }

    @GetMapping("/inactive")
    public ResponseEntity<List<CategoryStatusResponseDTO>> getInactiveCategories() {

        return ResponseEntity.ok(
                categoryService.getInactiveCategories()
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<UpdateCategoryResponseDTO>updateCategory(@PathVariable Long id,
                                                                   @Valid @RequestBody UpdateCategoryRequestDTO categoryreq ){
        UpdateCategoryResponseDTO categoryResp =
                categoryService.updateCategory(id, categoryreq);

        return ResponseEntity.ok(categoryResp);

    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id){
        categoryService.deleteCategory(id);

        return ResponseEntity
                .noContent()
                .build();
    }


    //soft delete
    @PatchMapping("/delete-soft/{id}")
    public ResponseEntity<Void> deleteCategorySoftly(@PathVariable Long id) {
        categoryService.deleteCategorySoftly(id);

        return ResponseEntity
                .noContent()
                .build();
    }

    @PatchMapping("/restore/{id}")
    public ResponseEntity<Void> restoreCategory(@PathVariable Long id) {

        categoryService.restoreCategory(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}

