package com.lnt.eventops.service;

import com.lnt.eventops.entity.Event;
import com.lnt.eventops.exception.BusinessRuleException;
import com.lnt.eventops.exception.ResourceNotFoundException;
import com.lnt.eventops.repository.EventRepository;
import com.lnt.eventops.repository.RegistrationRepository;
import com.lnt.eventops.repository.SessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class EventService {

    private final EventRepository eventRepository;
    private final SessionRepository sessionRepository;
    private final RegistrationRepository registrationRepository;

    public EventService(EventRepository eventRepository,
                        SessionRepository sessionRepository,
                        RegistrationRepository registrationRepository) {
        this.eventRepository = eventRepository;
        this.sessionRepository = sessionRepository;
        this.registrationRepository = registrationRepository;
    }

    public List<Event> findAll() {
        return eventRepository.findAll();
    }

    public List<Event> search(String status, String type) {
        List<Event> all = eventRepository.findAll();
        return all.stream().filter(e -> {
            boolean okStatus = status == null || status.isBlank()
                    || (e.getEventStatus() != null && e.getEventStatus().name().equalsIgnoreCase(status));
            boolean okType = type == null || type.isBlank()
                    || (e.getEventType() != null && e.getEventType().toLowerCase().contains(type.toLowerCase()));
            return okStatus && okType;
        }).collect(Collectors.toList());
    }

    public Event findById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + id));
    }

    public Event create(Event event) {
        if (eventRepository.existsByEventCodeIgnoreCase(event.getEventCode())) {
            throw new BusinessRuleException(
                    "Event code '" + event.getEventCode() + "' already exists");
        }
        validateDateRange(event.getStartDate(), event.getEndDate());
        return eventRepository.save(event);
    }

    public Event update(Long id, Event updated) {
        Event existing = findById(id);
        if (!existing.getEventCode().equalsIgnoreCase(updated.getEventCode())
                && eventRepository.existsByEventCodeIgnoreCaseAndEventIdNot(updated.getEventCode(), id)) {
            throw new BusinessRuleException(
                    "Event code '" + updated.getEventCode() + "' already exists");
        }
        validateDateRange(updated.getStartDate(), updated.getEndDate());

        // If dates change, ensure no existing session falls outside the new range.
        if (datesChanged(existing, updated)) {
            List<com.lnt.eventops.entity.Session> sessions =
                    sessionRepository.findByEvent_EventIdOrderByStartDateTimeAsc(id);
            for (com.lnt.eventops.entity.Session s : sessions) {
                if (s.getStartDateTime().toLocalDate().isBefore(updated.getStartDate())
                        || s.getEndDateTime().toLocalDate().isAfter(updated.getEndDate())) {
                    throw new BusinessRuleException(
                            "Cannot change event dates: session '" + s.getSessionTitle()
                                    + "' (" + s.getStartDateTime() + ") falls outside the new date range");
                }
            }
        }

        existing.setEventCode(updated.getEventCode());
        existing.setEventName(updated.getEventName());
        existing.setEventType(updated.getEventType());
        existing.setStartDate(updated.getStartDate());
        existing.setEndDate(updated.getEndDate());
        existing.setDescription(updated.getDescription());
        existing.setEventStatus(updated.getEventStatus());
        existing.setEventCapacity(updated.getEventCapacity());
        return eventRepository.save(existing);
    }

    public void delete(Long id) {
        Event existing = findById(id);
        long sessions = sessionRepository.countByEvent_EventId(id);
        long regs = registrationRepository.countByEvent_EventId(id);
        if (sessions > 0 || regs > 0) {
            throw new BusinessRuleException(
                    "Event cannot be deleted: it has " + sessions + " session(s) and "
                            + regs + " registration(s). Cancel the event status instead.");
        }
        eventRepository.delete(existing);
    }

    private void validateDateRange(java.time.LocalDate start, java.time.LocalDate end) {
        if (start == null || end == null) {
            throw new BusinessRuleException("Start date and end date are required");
        }
        if (end.isBefore(start)) {
            throw new BusinessRuleException("End date cannot be before start date");
        }
    }

    private boolean datesChanged(Event existing, Event updated) {
        return !existing.getStartDate().equals(updated.getStartDate())
                || !existing.getEndDate().equals(updated.getEndDate());
    }
}
