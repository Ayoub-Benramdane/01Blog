package com.zone.blog.repository;

import java.util.List;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.zone.blog.model.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByName(String name);

    Set<Category> findCategoriesByIdIn(List<Long> ids);

    @Override
    List<Category> findAll();

    @Query(value = """
            SELECT c.*
            FROM categories c
            INNER JOIN post_categories pc ON pc.category_id = c.id
            INNER JOIN posts p ON p.id = pc.post_id
            GROUP BY c.id
            HAVING COUNT(p.id) > 0
            ORDER BY COUNT(p.id) DESC
            LIMIT 10
            """, nativeQuery = true)
    List<Category> findTopCategories();
}
