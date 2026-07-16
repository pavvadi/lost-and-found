package com.lostandfound.config;

import com.lostandfound.entity.Category;
import com.lostandfound.entity.Role;
import com.lostandfound.entity.User;
import com.lostandfound.repository.CategoryRepository;
import com.lostandfound.repository.RoleRepository;
import com.lostandfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public DataSeeder(RoleRepository roleRepository,
                      CategoryRepository categoryRepository,
                      UserRepository userRepository,
                      PasswordEncoder passwordEncoder) {
        this.roleRepository = roleRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        Role userRole = seedRole("ROLE_USER");
        Role adminRole = seedRole("ROLE_ADMIN");

        // 2. Seed Categories
        seedCategories();

        // 3. Seed Default Admin
        if (userRepository.findByEmail("admin@lostandfound.com").isEmpty()) {
            User admin = User.builder()
                    .fullName("System Administrator")
                    .email("admin@lostandfound.com")
                    .phoneNumber("123-456-7890")
                    .passwordHash(passwordEncoder.encode("adminpassword"))
                    .role(adminRole)
                    .status("ACTIVE")
                    .build();
            userRepository.save(admin);
            System.out.println("Default Admin account seeded: admin@lostandfound.com / adminpassword");
        }

        // 4. Seed Default User (Optional, for developer convenience)
        if (userRepository.findByEmail("user@lostandfound.com").isEmpty()) {
            User user = User.builder()
                    .fullName("Regular User")
                    .email("user@lostandfound.com")
                    .phoneNumber("987-654-3210")
                    .passwordHash(passwordEncoder.encode("userpassword"))
                    .role(userRole)
                    .status("ACTIVE")
                    .build();
            userRepository.save(user);
            System.out.println("Default User account seeded: user@lostandfound.com / userpassword");
        }
    }

    private Role seedRole(String roleName) {
        return roleRepository.findByName(roleName)
                .orElseGet(() -> roleRepository.save(Role.builder().name(roleName).build()));
    }

    private void seedCategories() {
        List<CategorySeedData> defaultCategories = Arrays.asList(
                new CategorySeedData("Mobile Phones", "smartphone", "Mobile and smartphones including Android and iOS devices"),
                new CategorySeedData("Wallets", "wallet", "Pocketbooks, wallets, purses, and cardholders"),
                new CategorySeedData("Bags", "briefcase", "Backpacks, suitcases, handbags, and travel luggage"),
                new CategorySeedData("Laptops", "laptop", "Notebook computers, laptops, power bricks, and tablets"),
                new CategorySeedData("Keys", "key", "Car keys, house keys, keychains, and smart fobs"),
                new CategorySeedData("Watches", "watch", "Smartwatches, wristwatches, and fitness trackers"),
                new CategorySeedData("ID Cards", "contact", "Government IDs, driver's licenses, student cards, and badges"),
                new CategorySeedData("Documents", "file-text", "Passports, certificates, tax forms, and books"),
                new CategorySeedData("Jewelry", "gem", "Rings, necklaces, bracelets, earrings, and precious metals"),
                new CategorySeedData("Electronics", "cpu", "Chargers, headphones, cameras, speakers, and cables"),
                new CategorySeedData("Clothing", "shirt", "Jackets, sweaters, shirts, hats, shoes, and coats"),
                new CategorySeedData("Others", "help-circle", "Any other items not fitting into existing categories")
        );

        for (CategorySeedData seed : defaultCategories) {
            if (!categoryRepository.existsByName(seed.name())) {
                categoryRepository.save(Category.builder()
                        .name(seed.name())
                        .icon(seed.icon())
                        .description(seed.description())
                        .build());
            }
        }
    }

    private record CategorySeedData(String name, String icon, String description) {}
}
