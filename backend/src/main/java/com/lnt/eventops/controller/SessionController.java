package com.lnt.eventops.controller;

import com.lnt.eventops.entity.Session;
import com.lnt.eventops.payload.SessionRequest;
import com.lnt.eventops.service.SessionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService service;

    public SessionController(SessionService service) {
        this.service = service;
    }

    @GetMapping
    public List<Session> list(@RequestParam(required = false) Long eventId,
                              @RequestParam(required = false) Long venueId,
                              @RequestParam(required = false) Long speakerId) {
        if (eventId != null) return service.findByEvent(eventId);
        if (venueId != null) return service.findByVenue(venueId);
        if (speakerId != null) return service.findBySpeaker(speakerId);
        return service.findAll();
    }

    @GetMapping("/{id}")
    public Session get(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Session> create(@Valid @RequestBody SessionRequest req) {
        Session saved = service.create(req);
        return ResponseEntity
                .created(URI.create("/api/sessions/" + saved.getSessionId()))
                .body(saved);
    }

    @PutMapping("/{id}")
    public Session update(@PathVariable Long id, @Valid @RequestBody SessionRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
