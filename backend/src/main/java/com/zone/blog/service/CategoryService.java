package com.zone.blog.service;

import java.util.List;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.dto.response.CategoryDTO;
import com.zone.blog.model.Category;
import com.zone.blog.repository.CategoryRepository;

@Service
public class CategoryService {

    private final SeedDatabase seedDatabase;

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository, SeedDatabase seedDatabase) {
        this.categoryRepository = categoryRepository;
        this.seedDatabase = seedDatabase;
    }

    @Cacheable(value = "categories")
    @Transactional(readOnly = true)
    public List<CategoryDTO> getAllCategories() {
        if (categoryRepository.count() == 0) {
            seedDatabase.seedCategories();
        }
        
        List<Category> categories = categoryRepository.findAll();
        return categories.stream()
                .map(category -> convertToCategoryDTO(category))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryDTO> getTopCategories() {
        if (categoryRepository.count() == 0) {
            seedDatabase.seedCategories();
        }

        List<Category> categories = categoryRepository.findTopCategories();
        return categories.stream()
                .map(category -> convertToCategoryDTO(category))
                .toList();
    }

    private CategoryDTO convertToCategoryDTO(Category category) {
        return new CategoryDTO(
                category.getId(),
                category.getName(),
                category.getIcon(),
                category.getColor(),
                category.getBackground()
        );
    }
}
