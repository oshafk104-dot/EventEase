package com.lnt.eventops.controller;

import com.lnt.eventops.entity.Registration;
import com.lnt.eventops.service.AttendeeService;
import com.lnt.eventops.service.PortalSessionService;
import com.lnt.eventops.service.SessionService;
import org.springframework.web.bind.annotation.*;
import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attendee")
public class AttendeeController {
    private final AttendeeService service;
    private final PortalSessionService auth;
    private final SessionService sessions;

    public AttendeeController(AttendeeService service, PortalSessionService auth, SessionService sessions) {
        this.service = service; this.auth = auth; this.sessions = sessions;
    }

    public static class Signup {
        @NotNull public Long eventId;
        @Size(max = 300) public String sessionSelection;
    }

    private String username(HttpServletRequest request) { return auth.principal(request).username; }

    @GetMapping("/profile")
    public Map<String, String> profile(HttpServletRequest request) { return service.profile(username(request)); }

    @GetMapping("/events")
    public List<Map<String, Object>> events() { return service.availableEvents(); }

    @GetMapping("/events/{id}/sessions")
    public List<Map<String, Object>> timetable(@PathVariable Long id) {
        service.publicEvent(id);
        return sessions.findByEvent(id).stream().map(s -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("title", s.getSessionTitle());
            item.put("start", s.getStartDateTime());
            item.put("end", s.getEndDateTime());
            item.put("venue", s.getVenue().getVenueName());
            item.put("speaker", s.getSpeaker().getSpeakerName());
            return item;
        }).collect(Collectors.toList());
    }

    @GetMapping("/registrations")
    public List<Registration> mine(HttpServletRequest request) { return service.mine(username(request)); }

    @PostMapping("/registrations")
    public Registration register(@Valid @RequestBody Signup input, HttpServletRequest request) {
        return service.register(username(request), input.eventId, input.sessionSelection);
    }

    @PatchMapping("/registrations/{id}/cancel")
    public Registration cancel(@PathVariable Long id, HttpServletRequest request) {
        return service.cancel(username(request), id);
    }
}
