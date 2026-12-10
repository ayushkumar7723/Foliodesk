package com.example.library_management_project.controller;


import com.example.library_management_project.dto.CreateBookRequestDTO;
import com.example.library_management_project.dto.CreateBookResponseDTO;
import com.example.library_management_project.dto.UpdateBookRequestDTO;
import com.example.library_management_project.dto.UpdateBookResponseDTO;
import com.example.library_management_project.service.BookService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/book/library")
public class BookController {

    private BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }
    //create book
    @PostMapping
    public ResponseEntity<CreateBookResponseDTO> createBook(
            @Valid @RequestBody CreateBookRequestDTO bookRequestDTO) {
       CreateBookResponseDTO createdBook = bookService.createBook(bookRequestDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdBook);


    }

    @GetMapping("/{id}")
    public ResponseEntity<CreateBookResponseDTO> getBook(@PathVariable Long id) {
        CreateBookResponseDTO bookResp = bookService.getBook(id);

        return ResponseEntity.ok(bookResp);

    }

    @GetMapping()
    public ResponseEntity <List<CreateBookResponseDTO>> getallBook() {
        List<CreateBookResponseDTO> bookList = bookService.getallBook();

        return ResponseEntity.ok(bookList);
    }

    @GetMapping("/all")
    public ResponseEntity<List<CreateBookResponseDTO>>
    getAllBooksIncludingDeleted() {

        return ResponseEntity.ok(
                bookService.getAllBooksIncludingDeleted()
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<UpdateBookResponseDTO>updateBook(@PathVariable Long id,
                                                           @Valid @RequestBody UpdateBookRequestDTO bookreq ){
        UpdateBookResponseDTO bookResp = bookService.updateBook(id, bookreq);

        return ResponseEntity.ok(bookResp);

    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id){
        bookService.deleteBook(id);

        return ResponseEntity
                .noContent()
                .build();
    }
    @PatchMapping("/delete-soft/{id}")
    public ResponseEntity<Void> deleteBookSoftly(@PathVariable Long id) {
        bookService.deleteBookSoftly(id);

        return ResponseEntity
                .noContent()
                .build();
    }
    @PatchMapping("/restore/{id}")
    public ResponseEntity<Void> restoreBook(@PathVariable Long id) {

        bookService.restoreBook(id);

        return ResponseEntity.noContent().build();
    }
}



