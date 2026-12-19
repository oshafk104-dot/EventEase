package com.lnt.eventops.service;

import com.lnt.eventops.entity.Registration;
import com.lnt.eventops.entity.Event;
import com.lnt.eventops.exception.BusinessRuleException;
import com.lnt.eventops.exception.ResourceNotFoundException;
import com.lnt.eventops.payload.RegistrationRequest;
import com.lnt.eventops.repository.RegistrationRepository;
import com.lnt.eventops.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class RegistrationService {

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;

    public RegistrationService(RegistrationRepository registrationRepository,
                               EventRepository eventRepository) {
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
    }

    public List<Registration> findAll() {
        return registrationRepository.findAll();
    }

    public List<Registration> findByEvent(Long eventId) {
        return registrationRepository.findByEvent_EventIdOrderByAttendeeNameAsc(eventId);
    }

    public List<Registration> search(Long eventId, String status, String name) {
        List<Registration> list;
        if (eventId != null) {
            list = registrationRepository.findByEvent_EventIdOrderByAttendeeNameAsc(eventId);
        } else {
            list = registrationRepository.findAll();
        }
        final Long ev = eventId;
        return list.stream().filter(r -> {
            boolean okStatus = status == null || status.isBlank()
                    || (r.getRegistrationStatus() != null
                        && r.getRegistrationStatus().name().equalsIgnoreCase(status));
            boolean okName = name == null || name.isBlank()
                    || (r.getAttendeeName() != null
                        && r.getAttendeeName().toLowerCase().contains(name.toLowerCase()));
            return okStatus && okName;
        }).collect(Collectors.toList());
    }

    public Registration findById(Long id) {
        return registrationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found with id " + id));
    }

    /** Active (non-cancelled) registration count for an event. */
    public long activeCount(Long eventId) {
        return registrationRepository.countByEvent_EventIdAndRegistrationStatus(
                eventId, Registration.RegistrationStatus.ACTIVE);
    }

    public Registration create(RegistrationRequest req) {
        Event event = eventRepository.findLockedById(req.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + req.getEventId()));

        // Enforce event capacity policy using ACTIVE registrations.
        long active = activeCount(event.getEventId());
        if (active >= event.getEventCapacity()) {
            throw new BusinessRuleException(
                    "Event capacity exceeded: " + event.getEventName() + " allows "
                            + event.getEventCapacity() + " attendees (active=" + active + ")");
        }

        Registration reg = new Registration();
        reg.setEvent(event);
        reg.setAttendeeName(req.getAttendeeName());
        reg.setAttendeeEmail(req.getAttendeeEmail());
        reg.setPhone(req.getPhone());
        reg.setRegistrationDate(req.getRegistrationDate() != null
                ? req.getRegistrationDate() : LocalDate.now());
        reg.setRegistrationStatus(req.getRegistrationStatus() != null
                ? req.getRegistrationStatus() : Registration.RegistrationStatus.ACTIVE);
        reg.setSessionSelection(req.getSessionSelection());
        return registrationRepository.save(reg);
    }

    public Registration update(Long id, RegistrationRequest req) {
        Registration existing = findById(id);
        Event event = eventRepository.findById(req.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + req.getEventId()));

        // If this registration is (or will become) ACTIVE, ensure capacity holds.
        boolean willBeActive = req.getRegistrationStatus() == null
                || req.getRegistrationStatus() == Registration.RegistrationStatus.ACTIVE;
        if (willBeActive && existing.getRegistrationStatus() != Registration.RegistrationStatus.ACTIVE) {
            long active = activeCount(event.getEventId());
            if (active >= event.getEventCapacity()) {
                throw new BusinessRuleException(
                        "Event capacity exceeded: " + event.getEventName() + " allows "
                                + event.getEventCapacity() + " attendees (active=" + active + ")");
            }
        }

        existing.setEvent(event);
        existing.setAttendeeName(req.getAttendeeName());
        existing.setAttendeeEmail(req.getAttendeeEmail());
        existing.setPhone(req.getPhone());
        if (req.getRegistrationDate() != null) {
            existing.setRegistrationDate(req.getRegistrationDate());
        }
        if (req.getRegistrationStatus() != null) {
            existing.setRegistrationStatus(req.getRegistrationStatus());
        }
        existing.setSessionSelection(req.getSessionSelection());
        return registrationRepository.save(existing);
    }

    /** Status-based cancellation (soft): cancelled registrations don't count. */
    public Registration cancel(Long id) {
        Registration existing = findById(id);
        existing.setRegistrationStatus(Registration.RegistrationStatus.CANCELLED);
        return registrationRepository.save(existing);
    }

    public void delete(Long id) {
        Registration existing = findById(id);
        registrationRepository.delete(existing);
    }
}
