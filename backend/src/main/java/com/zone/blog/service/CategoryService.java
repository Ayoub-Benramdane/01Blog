package com.zone.blog.service;

import java.util.List;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.zone.blog.dto.response.CategoryDTO;
import com.zone.blog.helper.EntityToDto;
import com.zone.blog.model.Category;
import com.zone.blog.repository.CategoryRepository;

@Service
public class CategoryService {

    private final SeedDatabase seedDatabase;
    private final EntityToDto entityToDto;
    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository, SeedDatabase seedDatabase, EntityToDto entityToDto) {
        this.categoryRepository = categoryRepository;
        this.seedDatabase = seedDatabase;
        this.entityToDto = entityToDto;
    }

    @Cacheable(value = "categories")
    @Transactional(readOnly = true)
    public List<CategoryDTO> getAllCategories() {
        List<Category> categories = categoryRepository.findAll();
        return categories.stream()
                .map(category -> entityToDto.convertToCategoryDTO(category))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryDTO> getTopCategories() {
        List<Category> categories = categoryRepository.findTopCategories();
        return categories.stream()
                .map(category -> entityToDto.convertToCategoryDTO(category))
                .toList();
    }
}
