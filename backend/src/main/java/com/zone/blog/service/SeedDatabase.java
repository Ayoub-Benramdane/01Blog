package com.zone.blog.service;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.zone.blog.model.Category;
import com.zone.blog.model.Role;
import com.zone.blog.model.Status;
import com.zone.blog.model.User;
import com.zone.blog.repository.CategoryRepository;
import com.zone.blog.repository.UserRepository;

@Service
public class SeedDatabase {
    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private String[] categories;
    private String[] icons;
    private String[] colors;
    private String[] backgrounds;
    private final CategoryRepository categoryRepository;

    public SeedDatabase(UserRepository userRepository, PasswordEncoder passwordEncoder,
            CategoryRepository categoryRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.categoryRepository = categoryRepository;
    }

    public void seedAdmin() {
        User admin = new User();
        admin.setUsername("admin");
        admin.setEmail("admin@gmail.com");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setFirstname("Admin");
        admin.setLastname("User");
        admin.setAvatar("avatars/admin-avatar.png");
        admin.setCover("covers/admin-cover.png");
        admin.setRole(Role.ADMIN);
        admin.setStatus(Status.ACTIVE);
        admin.setCreatedAt(LocalDateTime.now());
        userRepository.save(admin);
    }

    public void seedCategories() {
        categories = new String[] {
                "General", "Technology", "Health", "Travel", "Food", "Lifestyle", "Education",
                "Finance", "Entertainment", "Sports", "Science", "Art", "Politics", "Environment",
                "Culture", "History", "Fashion", "Music", "Movies", "Books", "Photography", "Gaming",
                "Programming", "Backend", "Frontend", "DevOps", "Productivity"
        };

        icons = new String[] {
                "🗂️", "💻", "🩺", "✈️", "🍔", "🏡", "🎓", "💰", "🎬", "⚽", "🔬",
                "🎨", "🏛️", "🌍", "🏺", "⏳", "👗", "🎵", "🎥", "📚", "📷", "🎮",
                "👨‍💻", "👩‍💻", "⚙️", "📈", "🧑‍💼"
        };

        colors = new String[] {
                "#455A64","#1976D2","#0097A7","#303F9F","#E64A19","#C2185B","#512DA8","#388E3C","#7B1FA2","#D32F2F","#00796B",
                "#C2185B","#5D4037","#689F38","#FFA000","#616161","#AD1457","#4527A0","#C62828","#37474F","#F57C00","#6A1B9A",
                "#1976D2","#00796B","#512DA8","#388E3C","#7B1FA2"};

        backgrounds = new String[] {
                "#ECEFF1","#E3F2FD","#E0F7FA","#E8EAF6","#FBE9E7","#FCE4EC","#EDE7F6","#E8F5E9","#F3E5F5","#FFEBEE","#E0F2F1",
                "#FCE4EC","#EFEBE9","#F1F8E9","#FFF8E1","#F5F5F5","#FCE4EC","#EDE7F6","#FFEBEE","#ECEFF1","#FFF3E0","#F3E5F5",
                "#E3F2FD","#E0F7FA","#EDE7F6","#E8F5E9","#F3E5F5"};

        for (int i = 0; i < categories.length; i++) {
            String categoryName = categories[i];
            String icon = icons[i];
            if (!categoryRepository.existsByName(categoryName)) {
                Category category = new Category();
                category.setName(categoryName);
                category.setIcon(icon);
                category.setColor(colors[i]);
                category.setBackground(backgrounds[i]);
                categoryRepository.save(category);
            }
        }
    }
}
