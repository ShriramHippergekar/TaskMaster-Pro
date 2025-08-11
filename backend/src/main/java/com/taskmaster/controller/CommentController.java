package com.taskmaster.controller;

import com.taskmaster.model.Comment;
import com.taskmaster.model.TaskItem;
import com.taskmaster.model.User;
import com.taskmaster.repository.CommentRepository;
import com.taskmaster.repository.TaskItemRepository;
import com.taskmaster.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin(origins = "*")
public class CommentController {
    private final CommentRepository repo;
    private final TaskItemRepository taskRepo;
    private final UserRepository userRepo;

    public CommentController(CommentRepository repo, TaskItemRepository taskRepo, UserRepository userRepo){
        this.repo = repo; this.taskRepo = taskRepo; this.userRepo = userRepo;
    }

    @PostMapping
    public ResponseEntity<?> add(@RequestBody Comment c){
        c.setCreatedAt(LocalDateTime.now());
        if(c.getAuthor()!=null && c.getAuthor().getId()!=null) userRepo.findById(c.getAuthor().getId()).ifPresent(c::setAuthor);
        if(c.getTask()!=null && c.getTask().getId()!=null) taskRepo.findById(c.getTask().getId()).ifPresent(c::setTask);
        Comment saved = repo.save(c);
        return ResponseEntity.ok(saved);
    }
}
