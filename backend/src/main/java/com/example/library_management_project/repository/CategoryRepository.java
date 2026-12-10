package com.example.library_management_project.repository;

import com.example.library_management_project.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;


@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByIdAndDeletedIsFalse(Long id);
    List<Category> findByDeletedIsFalse();
    boolean existsByNameAndDeletedIsFalse(String name);
    boolean existsByNameAndIdNotAndDeletedIsFalse(String name, Long id);
    List<Category> findByDeletedIsTrue();
}
