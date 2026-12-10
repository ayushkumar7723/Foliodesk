package com.example.library_management_project.service;


import com.example.library_management_project.dto.CreateBookRequestDTO;
import com.example.library_management_project.dto.CreateBookResponseDTO;
import com.example.library_management_project.dto.UpdateBookRequestDTO;
import com.example.library_management_project.dto.UpdateBookResponseDTO;
import com.example.library_management_project.entity.Book;
import com.example.library_management_project.entity.Category;
import com.example.library_management_project.exception.ResourceNotFoundException;
import com.example.library_management_project.repository.BookRepository;
import com.example.library_management_project.repository.BorrowRecordRepository;
import com.example.library_management_project.repository.CategoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class BookService {
    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final BorrowRecordRepository borrowRecordRepository;

    public BookService(BookRepository bookRepository,
                       CategoryRepository categoryRepository,
                       BorrowRecordRepository borrowRecordRepository) {

        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
        this.borrowRecordRepository = borrowRecordRepository;
    }
    public CreateBookResponseDTO createBook(CreateBookRequestDTO bookReqDto) {
        Book book = mapToEntity(bookReqDto);

        Book bookResp = bookRepository.save(book);

        CreateBookResponseDTO responseDto = mapToDto(bookResp);
        responseDto.setMessage("Book saved successfully");
        return responseDto;
    }

    public CreateBookResponseDTO getBook(Long id) {
        Book bookResp = bookRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Book with id " + id + " not found"));
        return mapToDto(bookResp);
    }

    public List<CreateBookResponseDTO> getallBook() {
        List<Book> bookList = bookRepository.findByDeletedIsFalse();

        return bookList.stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<CreateBookResponseDTO> getAllBooksIncludingDeleted() {

        return bookRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public UpdateBookResponseDTO updateBook(Long id, UpdateBookRequestDTO bookReq) {
        Book existingBook = bookRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Book with id "+id+" not found"));

        int borrowedCopies =
                existingBook.getTotalCopies()
                        - existingBook.getAvailableCopies();

        Category category = categoryRepository
                .findByIdAndDeletedIsFalse(bookReq.getCategoryId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category with id " +
                                        bookReq.getCategoryId() + " not found"));

        int newTotalCopies = bookReq.getTotalCopies();

        if (newTotalCopies < borrowedCopies) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Total copies cannot be less than the number of borrowed copies"
            );
        }
        int newAvailableCopies =
                newTotalCopies - borrowedCopies;

        existingBook.setTitle(bookReq.getTitle());
        existingBook.setAuthor(bookReq.getAuthor());
        existingBook.setIsbn(bookReq.getIsbn());
        existingBook.setTotalCopies(bookReq.getTotalCopies());
        existingBook.setAvailableCopies(newAvailableCopies);
        existingBook.setCategory(category);

        Book savedBook = bookRepository.save(existingBook);

        UpdateBookResponseDTO responseDto = mapToUpdateDto(savedBook);
        responseDto.setMessage("Book updated successfully");

        return responseDto;
    }

    public void deleteBook(Long id) {

        Book bookToBeDeleted = bookRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Book with id " + id + " not found"));

        int borrowedCopies =
                bookToBeDeleted.getTotalCopies()
                        - bookToBeDeleted.getAvailableCopies();

        if (borrowedCopies > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this book. Some copies are currently borrowed."
            );
        }

        if (borrowRecordRepository.existsByBookId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot permanently delete this book because it has borrowing records. Please archive the book instead."
            );
        }

        if (!Boolean.TRUE.equals(bookToBeDeleted.getDeleted())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Archive the book before permanently deleting it."
            );
        }


        bookRepository.delete(bookToBeDeleted);
    }

    public void deleteBookSoftly(Long id) {

        Book bookToBeDeleted = bookRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Book with id " + id + " not found"));

        int borrowedCopies =
                bookToBeDeleted.getTotalCopies()
                        - bookToBeDeleted.getAvailableCopies();

        if (borrowedCopies > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot archive this book. Return all borrowed copies first."
            );
        }

        bookToBeDeleted.setDeleted(true);

        bookRepository.save(bookToBeDeleted);
    }

    public void restoreBook(Long id) {

        Book bookToBeRestored = bookRepository
                .findByIdAndDeletedIsTrue(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Archived book with id " + id + " not found"));

        Category category = bookToBeRestored.getCategory();

        if (category == null ||
                categoryRepository
                        .findByIdAndDeletedIsFalse(category.getId())
                        .isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot restore this book because its category is inactive or unavailable."
            );
        }

        bookToBeRestored.setDeleted(false);

        bookRepository.save(bookToBeRestored);
    }

    private Book mapToEntity(CreateBookRequestDTO bookRequestDTO) {
        Book book = new Book();

        book.setTitle(bookRequestDTO.getTitle());
        book.setAuthor(bookRequestDTO.getAuthor());
        book.setIsbn(bookRequestDTO.getIsbn());
        book.setTotalCopies(bookRequestDTO.getTotalCopies());
        book.setAvailableCopies(bookRequestDTO.getTotalCopies());

        Category category = categoryRepository
                .findByIdAndDeletedIsFalse(bookRequestDTO.getCategoryId())
                .orElseThrow(() ->
                       new ResourceNotFoundException("Category with id " + bookRequestDTO.getCategoryId() + " not found"));

        book.setCategory(category);
        book.setDeleted(false);
        return book;
    }

    private CreateBookResponseDTO mapToDto(Book book){
        CreateBookResponseDTO responseDto = new CreateBookResponseDTO();

        responseDto.setId(book.getId());
        responseDto.setTitle(book.getTitle());
        responseDto.setAuthor(book.getAuthor());
        responseDto.setIsbn(book.getIsbn());
        responseDto.setAvailableCopies(book.getAvailableCopies());
        responseDto.setTotalCopies(book.getTotalCopies());

        responseDto.setCategoryId(book.getCategory().getId());
        responseDto.setCategoryName(book.getCategory().getName());
        responseDto.setDeleted(book.getDeleted());

        return responseDto;

    }

    private UpdateBookResponseDTO mapToUpdateDto(Book book){
        UpdateBookResponseDTO responseDto = new UpdateBookResponseDTO();


        responseDto.setId(book.getId());
        responseDto.setAuthor(book.getAuthor());
        responseDto.setIsbn(book.getIsbn());
        responseDto.setTitle(book.getTitle());
        responseDto.setTotalCopies(book.getTotalCopies());
        responseDto.setAvailableCopies(book.getAvailableCopies());
        responseDto.setCategoryId(book.getCategory().getId());
        responseDto.setCategoryName(book.getCategory().getName());

        int borrowedCopies =
                book.getTotalCopies() - book.getAvailableCopies();

        responseDto.setBorrowedCopies(borrowedCopies);

        return responseDto;
    }

}
