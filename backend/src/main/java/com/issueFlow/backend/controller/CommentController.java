package com.issueFlow.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.issueFlow.backend.entity.Comment;
import com.issueFlow.backend.repository.CommentRepository;
import com.issueFlow.backend.repository.TicketRepository;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin(origins = "*")
public class CommentController {

    private final CommentRepository commentRepository;
    private final TicketRepository ticketRepository;

    public CommentController(
            CommentRepository commentRepository,
            TicketRepository ticketRepository) {
        this.commentRepository = commentRepository;
        this.ticketRepository = ticketRepository;
    }

    @GetMapping("/ticket/{ticketId}")
    public List<Comment> getComments(@PathVariable Long ticketId) {
        if (!ticketRepository.existsById(ticketId)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Ticket not found");
        }

        return commentRepository.findByTicketIdOrderByCreatedAtAsc(ticketId);
    }

    @PostMapping("/ticket/{ticketId}")
    public Comment addComment(
            @PathVariable Long ticketId,
            @RequestBody Comment comment) {

        if (!ticketRepository.existsById(ticketId)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Ticket not found");
        }

        if (comment.getContent() == null ||
                comment.getContent().trim().isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Comment cannot be empty");
        }

        if (comment.getUsername() == null ||
                comment.getUsername().trim().isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Username is required");
        }

        comment.setTicketId(ticketId);
        comment.setContent(comment.getContent().trim());

        return commentRepository.save(comment);
    }
}