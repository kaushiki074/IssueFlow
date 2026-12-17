package com.issueFlow.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.issueFlow.backend.entity.Activity;

public interface ActivityRepository extends JpaRepository<Activity, Long> {

    List<Activity> findByTicketIdOrderByCreatedAtDesc(Long ticketId);

}