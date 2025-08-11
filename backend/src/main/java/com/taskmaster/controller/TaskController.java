package com.taskmaster.controller;

import com.taskmaster.model.TaskItem;
import com.taskmaster.model.Board;
import com.taskmaster.model.User;
import com.taskmaster.repository.TaskItemRepository;
import com.taskmaster.repository.BoardRepository;
import com.taskmaster.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {
    private final TaskItemRepository repo;
    private final BoardRepository boardRepo;
    private final UserRepository userRepo;

    public TaskController(TaskItemRepository repo, BoardRepository boardRepo, UserRepository userRepo){
        this.repo = repo; this.boardRepo = boardRepo; this.userRepo = userRepo;
    }

    @GetMapping
    public List<TaskItem> all(){ return repo.findAll(); }

    @GetMapping("/board/{boardId}")
    public List<TaskItem> byBoard(@PathVariable Long boardId){ return repo.findByBoardId(boardId); }

    @PostMapping
    public TaskItem create(@RequestBody TaskItem task){
        task.setCreatedAt(LocalDateTime.now());
        // attach board and assignee references if provided
        if(task.getBoard()!=null && task.getBoard().getId()!=null){
            boardRepo.findById(task.getBoard().getId()).ifPresent(task::setBoard);
        }
        if(task.getAssignee()!=null && task.getAssignee().getId()!=null){
            userRepo.findById(task.getAssignee().getId()).ifPresent(task::setAssignee);
        }
        return repo.save(task);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskItem> update(@PathVariable Long id, @RequestBody TaskItem task){
        return repo.findById(id).map(existing -> {
            existing.setTitle(task.getTitle());
            existing.setDescription(task.getDescription());
            if(task.getAssignee()!=null && task.getAssignee().getId()!=null) userRepo.findById(task.getAssignee().getId()).ifPresent(existing::setAssignee);
            existing.setDueDate(task.getDueDate());
            existing.setDone(task.isDone());
            repo.save(existing);
            return ResponseEntity.ok(existing);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/toggle")
    public ResponseEntity<TaskItem> toggleDone(@PathVariable Long id){
        return repo.findById(id).map(t -> {
            t.setDone(!t.isDone());
            repo.save(t);
            return ResponseEntity.ok(t);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id){
        return repo.findById(id).map(t -> { repo.deleteById(id); return ResponseEntity.noContent().build(); })
                .orElse(ResponseEntity.notFound().build());
    }
}
