package com.lnt.eventops.controller;

import com.lnt.eventops.entity.Venue;
import com.lnt.eventops.service.VenueService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/venues")
public class VenueController {

    private final VenueService service;

    public VenueController(VenueService service) {
        this.service = service;
    }

    @GetMapping
    public List<Venue> list(@RequestParam(required = false) String city,
                            @RequestParam(required = false) String code) {
        return service.search(city, code);
    }

    @GetMapping("/{id}")
    public Venue get(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Venue> create(@Valid @RequestBody Venue venue) {
        Venue saved = service.create(venue);
        return ResponseEntity
                .created(URI.create("/api/venues/" + saved.getVenueId()))
                .body(saved);
    }

    @PutMapping("/{id}")
    public Venue update(@PathVariable Long id, @Valid @RequestBody Venue venue) {
        return service.update(id, venue);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
