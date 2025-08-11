package com.taskmaster.controller;

import com.taskmaster.model.User;
import com.taskmaster.repository.UserRepository;
import com.taskmaster.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private final UserRepository repo;
    public AuthController(UserRepository repo){ this.repo = repo; }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String,String> body){
        String email = body.get("email");
        String password = body.get("password");
        return repo.findByEmail(email).filter(u -> u.getPassword()!=null && u.getPassword().equals(password))
                .map(u -> ResponseEntity.ok(Map.of("token", JwtUtil.generateToken(u.getEmail()), "name", u.getName())))
                .orElse(ResponseEntity.status(401).body(Map.of("error","invalid credentials")));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user){
        if(repo.findByEmail(user.getEmail()).isPresent()){
            return ResponseEntity.badRequest().body(Map.of("error","email exists"));
        }
        User saved = repo.save(user);
        return ResponseEntity.ok(saved);
    }
}
