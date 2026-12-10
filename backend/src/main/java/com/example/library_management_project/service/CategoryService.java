package com.example.library_management_project.service;

import com.example.library_management_project.dto.*;
import com.example.library_management_project.entity.Category;
import com.example.library_management_project.exception.DuplicateResourceException;
import com.example.library_management_project.exception.ResourceNotFoundException;
import com.example.library_management_project.repository.BookRepository;
import com.example.library_management_project.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CategoryService {
    private final CategoryRepository categoryRepository;
    private final BookRepository bookRepository;

    public CategoryService(CategoryRepository categoryRepository, BookRepository bookRepository) {
        this.categoryRepository = categoryRepository;
        this.bookRepository = bookRepository;
    }

    public CreateCategoryResponseDTO createCategory(CreateCategoryRequestDTO categoryRequestDTO ) {
        Category category = mapToEntity(categoryRequestDTO);

        if (categoryRepository.existsByNameAndDeletedIsFalse(category.getName())) {
            throw new DuplicateResourceException(
                    "Category with name " + category.getName()
                            + " already exists");
        }
        Category categoryResp = categoryRepository.save(category);
        CreateCategoryResponseDTO response = mapToDto(categoryResp);
        response.setMessage("Category created Successfully");

        return response;

    }

    public CreateCategoryResponseDTO getCategory(Long id) {
        Category categoryResp = categoryRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category with id " + id + " not found"));
        return mapToDto(categoryResp);

    }

    public List<CreateCategoryResponseDTO> getallCategory() {
        List<Category> categoryList = categoryRepository.findByDeletedIsFalse();

        return categoryList.stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<CategoryStatusResponseDTO> getAllCategoriesWithStatus() {

        return categoryRepository.findAll()
                .stream()
                .map(this::mapToStatusDto)
                .toList();
    }

    public List<CategoryStatusResponseDTO> getInactiveCategories() {

        return categoryRepository.findByDeletedIsTrue()
                .stream()
                .map(this::mapToStatusDto)
                .toList();
    }

    public UpdateCategoryResponseDTO updateCategory(Long id, UpdateCategoryRequestDTO categoryReq) {
        Category existingCategory = categoryRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category with id "+id+" not found"));

        boolean nameAlreadyExists =
                categoryRepository.existsByNameAndIdNotAndDeletedIsFalse(categoryReq.getName(), id);

        if (nameAlreadyExists) {
            throw new DuplicateResourceException(
                    "Category with name " + categoryReq.getName()
                            + " already exists");
        }

        existingCategory.setName(categoryReq.getName());

        Category savedCategory = categoryRepository.save(existingCategory);
        UpdateCategoryResponseDTO responseDto = mapToUpdateDto(savedCategory);
        responseDto.setMessage("Category updated successfully");
        return responseDto;
    }

    public void deleteCategory(Long id) {
        Category categoryToBeDeleted = categoryRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category with id " + id + " not found"));

        boolean booksExist =
                bookRepository.existsByCategoryId(id);

        if (booksExist) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot permanently delete category because books are associated with it"
            );
        }

        categoryRepository.delete(categoryToBeDeleted);
    }

    public  void deleteCategorySoftly(Long id){
        Category categoryToBeDeleted = categoryRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Category with id " + id + " not found"));

        boolean booksExist =
                bookRepository.existsByCategoryIdAndDeletedIsFalse(id);

        if (booksExist) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot deactivate category because active books are associated with it"
            );
        }

        categoryToBeDeleted.setDeleted(true);
        categoryRepository.save(categoryToBeDeleted);
    }

    public void restoreCategory(Long id) {

        Category categoryToBeRestored = categoryRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category with id " + id + " not found"));

        if (Boolean.FALSE.equals(categoryToBeRestored.getDeleted())) {
            return;
        }

        boolean nameAlreadyExists = categoryRepository
                .existsByNameAndIdNotAndDeletedIsFalse(
                        categoryToBeRestored.getName(), id);

        if (nameAlreadyExists) {
            throw new DuplicateResourceException(
                    "An active category with this name already exists");
        }

        categoryToBeRestored.setDeleted(false);

        categoryRepository.save(categoryToBeRestored);
    }

    private Category mapToEntity(CreateCategoryRequestDTO categoryRequestDTO) {
        Category category = new Category();

        category.setName(categoryRequestDTO.getName());

        category.setDeleted(false);
        return category;
    }

    private CreateCategoryResponseDTO mapToDto(Category category){
        CreateCategoryResponseDTO responseDto = new CreateCategoryResponseDTO();

        responseDto.setId(category.getId());
        responseDto.setName(category.getName());

        return responseDto;
    }
    private UpdateCategoryResponseDTO mapToUpdateDto(Category category){
        UpdateCategoryResponseDTO responseDto = new UpdateCategoryResponseDTO();


        responseDto.setId(category.getId());
        responseDto.setName(category.getName());

        return responseDto;
    }
    private CategoryStatusResponseDTO mapToStatusDto(Category category) {

        CategoryStatusResponseDTO responseDto =
                new CategoryStatusResponseDTO();

        responseDto.setId(category.getId());
        responseDto.setName(category.getName());
        responseDto.setDeleted(category.getDeleted());

        return responseDto;
    }

}
