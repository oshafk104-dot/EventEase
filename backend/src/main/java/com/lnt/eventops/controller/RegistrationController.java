package com.lnt.eventops.controller;

import com.lnt.eventops.entity.Registration;
import com.lnt.eventops.payload.RegistrationRequest;
import com.lnt.eventops.service.RegistrationService;
import com.lnt.eventops.service.RegistrationCsvService;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/registrations")
public class RegistrationController {

    private final RegistrationService service;
    private final RegistrationCsvService csv;

    public RegistrationController(RegistrationService service, RegistrationCsvService csv) {
        this.service = service;
        this.csv = csv;
    }

    @GetMapping("/export.csv")
    public ResponseEntity<byte[]> export(@RequestParam(required = false) Long eventId,
            @RequestParam(required = false) String status, @RequestParam(required = false) String name) {
        return ResponseEntity.ok().contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
                .header("Content-Disposition", "attachment; filename=registrations.csv")
                .body(csv.export(service.search(eventId, status, name)));
    }

    @GetMapping
    public List<Registration> list(@RequestParam(required = false) Long eventId,
                                   @RequestParam(required = false) String status,
                                   @RequestParam(required = false) String name) {
        return service.search(eventId, status, name);
    }

    @GetMapping("/{id}")
    public Registration get(@PathVariable Long id) {
        return service.findById(id);
    }

    @GetMapping("/event/{eventId}/active-count")
    public ResponseEntity<?> activeCount(@PathVariable Long eventId) {
        long active = service.activeCount(eventId);
        return ResponseEntity.ok(java.util.Collections.singletonMap("activeCount", active));
    }

    @PostMapping
    public ResponseEntity<Registration> create(@Valid @RequestBody RegistrationRequest req) {
        Registration saved = service.create(req);
        return ResponseEntity
                .created(URI.create("/api/registrations/" + saved.getRegistrationId()))
                .body(saved);
    }

    @PutMapping("/{id}")
    public Registration update(@PathVariable Long id, @Valid @RequestBody RegistrationRequest req) {
        return service.update(id, req);
    }

    /** Status-based cancellation: cancelled registrations no longer count as active. */
    @PatchMapping("/{id}/cancel")
    public Registration cancel(@PathVariable Long id) {
        return service.cancel(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
