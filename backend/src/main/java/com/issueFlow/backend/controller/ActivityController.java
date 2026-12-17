package com.issueFlow.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.issueFlow.backend.entity.Activity;
import com.issueFlow.backend.repository.ActivityRepository;
import com.issueFlow.backend.repository.TicketRepository;

@RestController
@RequestMapping("/api/activities")
@CrossOrigin(origins = "*")
public class ActivityController {

    private final ActivityRepository activityRepository;
    private final TicketRepository ticketRepository;

    public ActivityController(
            ActivityRepository activityRepository,
            TicketRepository ticketRepository) {
        this.activityRepository = activityRepository;
        this.ticketRepository = ticketRepository;
    }

    @GetMapping("/ticket/{ticketId}")
    public List<Activity> getActivities(@PathVariable Long ticketId) {

        if (!ticketRepository.existsById(ticketId)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Ticket not found");
        }

        return activityRepository
                .findByTicketIdOrderByCreatedAtDesc(ticketId);
    }

    @PostMapping("/ticket/{ticketId}")
    public Activity addActivity(
            @PathVariable Long ticketId,
            @RequestBody Activity activity) {

        if (!ticketRepository.existsById(ticketId)) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Ticket not found");
        }

        if (activity.getDescription() == null ||
                activity.getDescription().trim().isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Description is required");
        }

        if (activity.getUsername() == null ||
                activity.getUsername().trim().isEmpty()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Username is required");
        }

        activity.setTicketId(ticketId);
        activity.setDescription(activity.getDescription().trim());

        return activityRepository.save(activity);
    }
}