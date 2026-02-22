package com.zone.blog.repository;

import java.util.List;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;

import com.zone.blog.model.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByName(String name);

    Set<Category> findCategoriesByIdIn(List<Long> ids);
    
    @Override
    List<Category> findAll();
}
