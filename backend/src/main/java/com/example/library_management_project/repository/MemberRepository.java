package com.example.library_management_project.repository;

import com.example.library_management_project.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {
    Optional<Member> findByIdAndDeletedIsFalse(Long id);
    List<Member> findByDeletedIsFalse();
    Boolean existsByEmail(String emailId);
    boolean existsByEmailAndIdNot(String email, Long id);
}
