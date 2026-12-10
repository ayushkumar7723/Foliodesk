package com.example.library_management_project.service;


import com.example.library_management_project.dto.BorrowRecordListResponseDTO;
import com.example.library_management_project.dto.CreateBorrowRecordRequestDTO;
import com.example.library_management_project.dto.CreateBorrowRecordResponseDTO;
import com.example.library_management_project.dto.ExtendBorrowRecordRequestDTO;
import com.example.library_management_project.entity.Book;
import com.example.library_management_project.entity.BorrowRecord;
import com.example.library_management_project.entity.Member;
import com.example.library_management_project.exception.BookNotAvailableException;
import com.example.library_management_project.exception.ResourceNotFoundException;
import com.example.library_management_project.repository.BookRepository;
import com.example.library_management_project.repository.BorrowRecordRepository;
import com.example.library_management_project.repository.MemberRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class BorrowRecordService {
    private BorrowRecordRepository borrowRecordRepository;
    private BookRepository bookRepository;
    private MemberRepository memberRepository;

    public BorrowRecordService(
            BorrowRecordRepository borrowRecordRepository,
            BookRepository bookRepository,
            MemberRepository memberRepository) {

        this.borrowRecordRepository = borrowRecordRepository;
        this.bookRepository = bookRepository;
        this.memberRepository = memberRepository;
    }

    @Transactional
    public CreateBorrowRecordResponseDTO createBorrowRecord(CreateBorrowRecordRequestDTO borrowRecordRequestDTO) {


        Book book = bookRepository
                .findByIdAndDeletedIsFalse(borrowRecordRequestDTO.getBookId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Book with id " + borrowRecordRequestDTO.getBookId() + " not found"));
        BorrowRecord borrowRecord = mapToEntity(borrowRecordRequestDTO);
        borrowRecord.setBook(book);

        Member member = memberRepository
                .findByIdAndDeletedIsFalse(borrowRecordRequestDTO.getMemberId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Member with id " + borrowRecordRequestDTO.getMemberId() + " not found"));

        borrowRecord.setMember(member);

        if (borrowRecordRepository
                .existsByBookIdAndMemberIdAndStatusAndDeletedIsFalse(
                        book.getId(),
                        member.getId(),
                        "BORROWED")) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Member has already borrowed this book. Return it before borrowing again."
            );
        }

        if (book.getAvailableCopies() > 0) {
            book.setAvailableCopies(book.getAvailableCopies() - 1);
            bookRepository.save(book);
        } else {
            throw new
                    BookNotAvailableException("No available copies for this book");
        }
        BorrowRecord borrowRecordResp = borrowRecordRepository.save(borrowRecord);
        return mapToDto(borrowRecordResp);
    }

    public CreateBorrowRecordResponseDTO getBorrowRecord(Long id) {
        BorrowRecord borrowRecordResp = borrowRecordRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Borrow Record with id " + id + " not found"));
        return mapToDto(borrowRecordResp);

    }

    public BorrowRecordListResponseDTO getallBorrowRecord() {
        List<BorrowRecord> borrowRecord = borrowRecordRepository.findByDeletedIsFalse();

        List<CreateBorrowRecordResponseDTO> responseDtoList =
                borrowRecord.stream()
                        .map(this::mapToDto)
                        .toList();

        if (responseDtoList.isEmpty()) {

            return new BorrowRecordListResponseDTO(
                    "No borrow records found",
                    responseDtoList
            );
        }

        return new BorrowRecordListResponseDTO(
                "Borrow records fetched successfully",
                responseDtoList
        );

    }

    public CreateBorrowRecordResponseDTO extendBorrowRecord(Long id, ExtendBorrowRecordRequestDTO requestDTO) {

            BorrowRecord borrowRecord =
                    borrowRecordRepository.findByIdAndDeletedIsFalse(id)
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Borrow Record with id " + id + " not found"));

        if ("RETURNED".equals(borrowRecord.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot extend a returned borrow record"
            );
        }

        if (Boolean.TRUE.equals(borrowRecord.getExtensionUsed())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Borrow record has already been extended"
            );
        }
            LocalDate newDueDate =
                    borrowRecord.getDueDate()
                            .plusDays(requestDTO.getExtendByDays());

            borrowRecord.setDueDate(newDueDate);

            borrowRecord.setExtensionUsed(true);

            BorrowRecord updatedBorrowRecord =
                    borrowRecordRepository.save(borrowRecord);

            CreateBorrowRecordResponseDTO responseDTO =
                    mapToDto(updatedBorrowRecord);

            responseDTO.setMessage("Borrow record extended successfully");

            return responseDTO;
        }

    public void deleteBorrowRecord(Long id) {
        BorrowRecord borrowRecordToBeDeleted = borrowRecordRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Borrow Record with id " +id+ " not found"));

        if (!"RETURNED".equals(borrowRecordToBeDeleted.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete an unreturned borrow record. Return the book first."
            );
        }

        borrowRecordRepository.delete(borrowRecordToBeDeleted);

    }

    public void deleteBorrowRecordSoftly(Long id) {
        BorrowRecord borrowRecordToBeDeleted = borrowRecordRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Borrow Record with id " +id+ " not found"));

        if (!"RETURNED".equals(borrowRecordToBeDeleted.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot deactivate an unreturned borrow record. Return the book first."
            );
        }

        borrowRecordToBeDeleted.setDeleted(true);
        borrowRecordRepository.save(borrowRecordToBeDeleted);
    }

    @Transactional
    public CreateBorrowRecordResponseDTO returnBook(Long id) {

        BorrowRecord borrowRecord = borrowRecordRepository
                .findByIdAndDeletedIsFalse(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Borrow Record with id " + id + " not found"));

        // Check if the book is already returned
        // Check if the book is currently borrowed
        if (!"BORROWED".equals(borrowRecord.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only borrowed books can be returned"
            );
        }

        Book book = borrowRecord.getBook();

        // Increase available copies
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        // Update BorrowRecord
        borrowRecord.setReturnDate(LocalDate.now());
        borrowRecord.setStatus("RETURNED");

        BorrowRecord updatedBorrowRecord =
                borrowRecordRepository.save(borrowRecord);

        // Convert entity to response DTO
        CreateBorrowRecordResponseDTO responseDTO =
                mapToDto(updatedBorrowRecord);

        responseDTO.setMessage("Book returned successfully");

        return responseDTO;
    }
    private BorrowRecord mapToEntity(
            CreateBorrowRecordRequestDTO borrowRecordRequestDTO) {

        BorrowRecord borrowRecord = new BorrowRecord();

        LocalDate issueDate = LocalDate.now();

        borrowRecord.setIssueDate(issueDate);
        borrowRecord.setDueDate(issueDate.plusDays(7));
        borrowRecord.setReturnDate(null);
        borrowRecord.setStatus("BORROWED");
        borrowRecord.setDeleted(false);
        borrowRecord.setExtensionUsed(false);

        return borrowRecord;
    }

    private CreateBorrowRecordResponseDTO mapToDto(BorrowRecord borrowRecord) {

        CreateBorrowRecordResponseDTO responseDTO =
                new CreateBorrowRecordResponseDTO();

        responseDTO.setId(borrowRecord.getId());
        responseDTO.setIssueDate(borrowRecord.getIssueDate());
        responseDTO.setDueDate(borrowRecord.getDueDate());
        responseDTO.setReturnDate(borrowRecord.getReturnDate());
        responseDTO.setStatus(borrowRecord.getStatus());

        responseDTO.setExtensionUsed(
                Boolean.TRUE.equals(borrowRecord.getExtensionUsed())
        );

        responseDTO.setBookId(borrowRecord.getBook().getId());
        responseDTO.setBookName(borrowRecord.getBook().getTitle());

        responseDTO.setMemberId(borrowRecord.getMember().getId());
        responseDTO.setMemberName(borrowRecord.getMember().getName());

        return responseDTO;
    }


}
