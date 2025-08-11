package com.taskmaster.controller;

import com.taskmaster.model.User;
import com.taskmaster.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {
    private final UserRepository repo;
    public UserController(UserRepository repo){ this.repo = repo; }

    @GetMapping
    public List<User> all(){ return repo.findAll(); }

    @GetMapping("/{id}")
    public User get(@PathVariable Long id){ return repo.findById(id).orElse(null); }
}
