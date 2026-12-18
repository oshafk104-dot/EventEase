package com.lnt.eventops.controller;

import com.lnt.eventops.entity.Speaker;
import com.lnt.eventops.service.SpeakerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/speakers")
public class SpeakerController {

    private final SpeakerService service;

    public SpeakerController(SpeakerService service) {
        this.service = service;
    }

    @GetMapping
    public List<Speaker> list(@RequestParam(required = false) String name) {
        return service.search(name);
    }

    @GetMapping("/{id}")
    public Speaker get(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Speaker> create(@Valid @RequestBody Speaker speaker) {
        Speaker saved = service.create(speaker);
        return ResponseEntity
                .created(URI.create("/api/speakers/" + saved.getSpeakerId()))
                .body(saved);
    }

    @PutMapping("/{id}")
    public Speaker update(@PathVariable Long id, @Valid @RequestBody Speaker speaker) {
        return service.update(id, speaker);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
