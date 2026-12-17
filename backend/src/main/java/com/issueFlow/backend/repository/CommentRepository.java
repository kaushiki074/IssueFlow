package com.issueFlow.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.issueFlow.backend.entity.Comment;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    List<Comment> findByTicketIdOrderByCreatedAtAsc(Long ticketId);

}