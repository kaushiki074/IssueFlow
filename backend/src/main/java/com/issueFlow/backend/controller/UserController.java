package com.issueFlow.backend.controller;

import java.util.Map;

import com.issueFlow.backend.entity.User;
import com.issueFlow.backend.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        User user = userRepository.findById(id).orElse(null);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        String username = request.get("username");
        String email = request.get("email");

        if (username == null || username.isBlank()
                || email == null || email.isBlank()) {
            return ResponseEntity.badRequest()
                    .body("Username and email are required");
        }

        boolean usernameTaken = userRepository.findAll().stream()
                .anyMatch(other ->
                        !other.getId().equals(id)
                        && other.getUsername().equalsIgnoreCase(username));

        boolean emailTaken = userRepository.findAll().stream()
                .anyMatch(other ->
                        !other.getId().equals(id)
                        && other.getEmail().equalsIgnoreCase(email));

        if (usernameTaken) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Username already taken");
        }

        if (emailTaken) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Email already registered");
        }

        user.setUsername(username);
        user.setEmail(email);

        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "id", updatedUser.getId(),
                "username", updatedUser.getUsername(),
                "email", updatedUser.getEmail(),
                "role", updatedUser.getRole()
        ));
    }
}