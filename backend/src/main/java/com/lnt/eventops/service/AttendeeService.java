package com.lnt.eventops.service;

import com.lnt.eventops.entity.Event;
import com.lnt.eventops.entity.Registration;
import com.lnt.eventops.exception.BusinessRuleException;
import com.lnt.eventops.exception.ResourceNotFoundException;
import com.lnt.eventops.payload.RegistrationRequest;
import com.lnt.eventops.repository.EventRepository;
import com.lnt.eventops.repository.RegistrationRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.annotation.PostConstruct;
import java.time.LocalDate;
import java.util.*;

/** Self-service operations are scoped to the authenticated attendee account. */
@Service
public class AttendeeService {
    private final JdbcTemplate jdbc;
    private final EventRepository events;
    private final RegistrationRepository registrations;
    private final RegistrationService registrationService;
    private final String displayName;
    private final String email;

    public AttendeeService(JdbcTemplate jdbc, EventRepository events, RegistrationRepository registrations,
            RegistrationService registrationService,
            @Value("${PORTAL_STUDENT_NAME:Demo Student}") String displayName,
            @Value("${PORTAL_STUDENT_EMAIL:student@example.com}") String email) {
        this.jdbc = jdbc;
        this.events = events;
        this.registrations = registrations;
        this.registrationService = registrationService;
        this.displayName = displayName;
        this.email = email;
    }

    @PostConstruct
    public void initialize() {
        jdbc.execute("CREATE TABLE IF NOT EXISTS attendee_registration (" +
                "username VARCHAR(120) NOT NULL, event_id BIGINT NOT NULL, registration_id BIGINT NOT NULL PRIMARY KEY, " +
                "UNIQUE KEY uk_attendee_event (username, event_id), " +
                "CONSTRAINT fk_attendee_registration FOREIGN KEY (registration_id) REFERENCES registration(registration_id) ON DELETE CASCADE)");
    }

    public Map<String, String> profile(String username) {
        return Map.of("username", username, "name", displayName, "email", email);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> availableEvents() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Event event : events.findByEventStatus(Event.EventStatus.PUBLISHED)) {
            if (event.getEndDate().isBefore(LocalDate.now())) continue;
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("event", event);
            item.put("seatsRemaining", Math.max(0, event.getEventCapacity() - registrationService.activeCount(event.getEventId())));
            result.add(item);
        }
        result.sort(Comparator.comparing(m -> ((Event) m.get("event")).getStartDate()));
        return result;
    }

    public Event publicEvent(Long id) {
        Event event = events.findById(id).orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        if (event.getEventStatus() != Event.EventStatus.PUBLISHED && event.getEventStatus() != Event.EventStatus.ONGOING) {
            throw new ResourceNotFoundException("Event not found");
        }
        return event;
    }

    @Transactional(readOnly = true)
    public List<Registration> mine(String username) {
        List<Long> ids = jdbc.query("SELECT registration_id FROM attendee_registration WHERE username = ? ORDER BY registration_id DESC",
                (rs, row) -> rs.getLong(1), username);
        List<Registration> result = registrations.findAllById(ids);
        result.sort(Comparator.comparing(Registration::getRegistrationId).reversed());
        return result;
    }

    @Transactional
    public Registration register(String username, Long eventId, String selection) {
        Event event = events.findLockedById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        if (event.getEventStatus() != Event.EventStatus.PUBLISHED || event.getEndDate().isBefore(LocalDate.now())) {
            throw new BusinessRuleException("Registration is available only for published upcoming events.");
        }
        List<Long> existing = jdbc.query("SELECT registration_id FROM attendee_registration WHERE username = ? AND event_id = ?",
                (rs, row) -> rs.getLong(1), username, eventId);
        if (!existing.isEmpty()) {
            Registration reg = registrationService.findById(existing.get(0));
            if (reg.getRegistrationStatus() != Registration.RegistrationStatus.CANCELLED) {
                throw new BusinessRuleException("You already have a registration for this event.");
            }
            if (registrationService.activeCount(eventId) >= event.getEventCapacity()) {
                throw new BusinessRuleException("This event is full.");
            }
            reg.setRegistrationStatus(Registration.RegistrationStatus.ACTIVE);
            reg.setRegistrationDate(LocalDate.now());
            reg.setSessionSelection(selection);
            return registrations.save(reg);
        }
        RegistrationRequest req = new RegistrationRequest();
        req.setEventId(eventId);
        req.setAttendeeName(displayName);
        req.setAttendeeEmail(email);
        req.setRegistrationStatus(Registration.RegistrationStatus.ACTIVE);
        req.setSessionSelection(selection);
        Registration reg = registrationService.create(req);
        jdbc.update("INSERT INTO attendee_registration (username, event_id, registration_id) VALUES (?, ?, ?)",
                username, eventId, reg.getRegistrationId());
        return reg;
    }

    @Transactional
    public Registration cancel(String username, Long id) {
        Integer owned = jdbc.queryForObject("SELECT COUNT(*) FROM attendee_registration WHERE username = ? AND registration_id = ?",
                Integer.class, username, id);
        if (owned == null || owned == 0) throw new ResourceNotFoundException("Registration not found");
        return registrationService.cancel(id);
    }
}
