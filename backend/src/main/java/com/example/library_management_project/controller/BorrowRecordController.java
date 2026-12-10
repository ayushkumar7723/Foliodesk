package com.example.library_management_project.controller;


import com.example.library_management_project.dto.BorrowRecordListResponseDTO;
import com.example.library_management_project.dto.CreateBorrowRecordRequestDTO;
import com.example.library_management_project.dto.CreateBorrowRecordResponseDTO;
import com.example.library_management_project.dto.ExtendBorrowRecordRequestDTO;
import com.example.library_management_project.service.BorrowRecordService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/borrowRecord/library")
public class BorrowRecordController {
    private BorrowRecordService borrowRecordService;


    public BorrowRecordController(BorrowRecordService borrowRecordService) {
        this.borrowRecordService = borrowRecordService;
    }

    @PostMapping
    public ResponseEntity<CreateBorrowRecordResponseDTO> createBorrowRecord(
            @Valid @RequestBody CreateBorrowRecordRequestDTO borrowRecordRequestDTO) {
        CreateBorrowRecordResponseDTO createdBorrowRecord = borrowRecordService
                .createBorrowRecord(borrowRecordRequestDTO);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(createdBorrowRecord);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CreateBorrowRecordResponseDTO> getBorrowRecord(@PathVariable Long id) {
        CreateBorrowRecordResponseDTO borrowRecordResp = borrowRecordService.getBorrowRecord(id);

        return ResponseEntity.ok(borrowRecordResp);
    }

    @GetMapping
    public ResponseEntity <BorrowRecordListResponseDTO> getallBorrowRecord() {
        BorrowRecordListResponseDTO borrowRecordList = borrowRecordService.getallBorrowRecord();

        return ResponseEntity.ok(borrowRecordList);
    }


    //update student

    @PatchMapping("/extend/{id}")
    public ResponseEntity<CreateBorrowRecordResponseDTO> extendBorrowRecord(
            @PathVariable Long id,
            @Valid @RequestBody ExtendBorrowRecordRequestDTO requestDTO) {

        CreateBorrowRecordResponseDTO response =
                borrowRecordService.extendBorrowRecord(id, requestDTO);

        return ResponseEntity.ok(response);
    }

    //delete student

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBorrowRecord(@PathVariable Long id){
        borrowRecordService.deleteBorrowRecord(id);


        return ResponseEntity
                .noContent()
                .build();
    }


    //soft delete
    @PatchMapping("/delete-soft/{id}")
    public ResponseEntity<String> deleteBorrowRecordSoftly(@PathVariable Long id) {
        borrowRecordService.deleteBorrowRecordSoftly(id);

        return ResponseEntity
                .noContent()
                .build();
    }

    //return logic
    @PatchMapping("/return/{id}")
    public ResponseEntity<CreateBorrowRecordResponseDTO> returnBook(
            @PathVariable Long id) {

        CreateBorrowRecordResponseDTO response =
                borrowRecordService.returnBook(id);

        return ResponseEntity.ok(response);
    }

}
