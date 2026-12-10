package com.example.library_management_project.repository;

import com.example.library_management_project.entity.BorrowRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;


@Repository
public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {
    Optional<BorrowRecord> findByIdAndDeletedIsFalse(Long id);
    List<BorrowRecord> findByDeletedIsFalse();
    boolean existsByMemberId(Long memberId);
    boolean existsByMemberIdAndReturnDateIsNull(Long memberId);
    boolean existsByBookIdAndMemberIdAndStatusAndDeletedIsFalse(
            Long bookId,
            Long memberId,
            String status
    );
    boolean existsByBookId(Long bookId);
}
