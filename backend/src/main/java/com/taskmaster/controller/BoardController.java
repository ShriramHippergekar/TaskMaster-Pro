package com.taskmaster.controller;

import com.taskmaster.model.Board;
import com.taskmaster.repository.BoardRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/boards")
@CrossOrigin(origins = "*")
public class BoardController {
    private final BoardRepository repo;
    public BoardController(BoardRepository repo){ this.repo = repo; }

    @GetMapping
    public List<Board> all(){ return repo.findAll(); }

    @PostMapping
    public Board create(@RequestBody Board board){ return repo.save(board); }
}
