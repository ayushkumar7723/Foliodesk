package com.example.library_management_project.repository;

import com.example.library_management_project.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIdAndDeletedIsFalse(Long id);
    List<Book> findByDeletedIsFalse();
    boolean existsByCategoryIdAndDeletedIsFalse(Long categoryId);
    boolean existsByCategoryId(Long id);
    Optional<Book> findByIdAndDeletedIsTrue(Long id);



}
