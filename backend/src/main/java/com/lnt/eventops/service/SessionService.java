package com.lnt.eventops.service;

import com.lnt.eventops.entity.Session;
import com.lnt.eventops.entity.Event;
import com.lnt.eventops.entity.Venue;
import com.lnt.eventops.entity.Speaker;
import com.lnt.eventops.exception.BusinessRuleException;
import com.lnt.eventops.exception.ResourceNotFoundException;
import com.lnt.eventops.payload.SessionRequest;
import com.lnt.eventops.repository.SessionRepository;
import com.lnt.eventops.repository.EventRepository;
import com.lnt.eventops.repository.VenueRepository;
import com.lnt.eventops.repository.SpeakerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SessionService {

    private final SessionRepository sessionRepository;
    private final EventRepository eventRepository;
    private final VenueRepository venueRepository;
    private final SpeakerRepository speakerRepository;

    public SessionService(SessionRepository sessionRepository,
                          EventRepository eventRepository,
                          VenueRepository venueRepository,
                          SpeakerRepository speakerRepository) {
        this.sessionRepository = sessionRepository;
        this.eventRepository = eventRepository;
        this.venueRepository = venueRepository;
        this.speakerRepository = speakerRepository;
    }

    public List<Session> findAll() {
        return sessionRepository.findAll();
    }

    public List<Session> findByEvent(Long eventId) {
        return sessionRepository.findByEvent_EventIdOrderByStartDateTimeAsc(eventId);
    }

    public List<Session> findByVenue(Long venueId) {
        return sessionRepository.findByVenue_VenueIdOrderByStartDateTimeAsc(venueId);
    }

    public List<Session> findBySpeaker(Long speakerId) {
        return sessionRepository.findBySpeaker_SpeakerIdOrderByStartDateTimeAsc(speakerId);
    }

    public Session findById(Long id) {
        return sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id " + id));
    }

    public Session create(SessionRequest req) {
        Event event = eventRepository.findById(req.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + req.getEventId()));
        Venue venue = venueRepository.findById(req.getVenueId())
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found with id " + req.getVenueId()));
        Speaker speaker = speakerRepository.findById(req.getSpeakerId())
                .orElseThrow(() -> new ResourceNotFoundException("Speaker not found with id " + req.getSpeakerId()));

        validateTimes(req.getStartDateTime(), req.getEndDateTime());
        validateWithinEvent(event, req.getStartDateTime(), req.getEndDateTime());

        // No self-id yet -> use 0 so the <> filter excludes nothing.
        checkVenueOverlap(venue.getVenueId(), 0L, req.getStartDateTime(), req.getEndDateTime());
        checkSpeakerOverlap(speaker.getSpeakerId(), 0L, req.getStartDateTime(), req.getEndDateTime());

        Session session = new Session();
        session.setEvent(event);
        session.setVenue(venue);
        session.setSpeaker(speaker);
        session.setSessionTitle(req.getSessionTitle());
        session.setStartDateTime(req.getStartDateTime());
        session.setEndDateTime(req.getEndDateTime());
        session.setSessionCapacity(req.getSessionCapacity());
        return sessionRepository.save(session);
    }

    public Session update(Long id, SessionRequest req) {
        Session existing = findById(id);
        Event event = eventRepository.findById(req.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id " + req.getEventId()));
        Venue venue = venueRepository.findById(req.getVenueId())
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found with id " + req.getVenueId()));
        Speaker speaker = speakerRepository.findById(req.getSpeakerId())
                .orElseThrow(() -> new ResourceNotFoundException("Speaker not found with id " + req.getSpeakerId()));

        validateTimes(req.getStartDateTime(), req.getEndDateTime());
        validateWithinEvent(event, req.getStartDateTime(), req.getEndDateTime());

        checkVenueOverlap(venue.getVenueId(), id, req.getStartDateTime(), req.getEndDateTime());
        checkSpeakerOverlap(speaker.getSpeakerId(), id, req.getStartDateTime(), req.getEndDateTime());

        existing.setEvent(event);
        existing.setVenue(venue);
        existing.setSpeaker(speaker);
        existing.setSessionTitle(req.getSessionTitle());
        existing.setStartDateTime(req.getStartDateTime());
        existing.setEndDateTime(req.getEndDateTime());
        existing.setSessionCapacity(req.getSessionCapacity());
        return sessionRepository.save(existing);
    }

    public void delete(Long id) {
        Session existing = findById(id);
        sessionRepository.delete(existing);
    }

    // ---- business-rule helpers ----

    private void validateTimes(java.time.LocalDateTime start, java.time.LocalDateTime end) {
        if (start == null || end == null) {
            throw new BusinessRuleException("Session start and end times are required");
        }
        if (!end.isAfter(start)) {
            throw new BusinessRuleException("Session end time must be after start time");
        }
    }

    private void validateWithinEvent(Event event, java.time.LocalDateTime start, java.time.LocalDateTime end) {
        if (start.toLocalDate().isBefore(event.getStartDate())
                || end.toLocalDate().isAfter(event.getEndDate())) {
            throw new BusinessRuleException(
                    "Session must be scheduled between " + event.getStartDate()
                            + " and " + event.getEndDate());
        }
    }

    private void checkVenueOverlap(Long venueId, Long ignoreId,
                                   java.time.LocalDateTime start, java.time.LocalDateTime end) {
        List<Session> clashes = sessionRepository.findOverlappingForVenue(venueId, ignoreId, start, end);
        if (!clashes.isEmpty()) {
            Session s = clashes.get(0);
            throw new BusinessRuleException(
                    "Venue clash: '" + s.getVenue().getVenueName() + "' is already booked for '"
                            + s.getSessionTitle() + "' from " + s.getStartDateTime() + " to " + s.getEndDateTime());
        }
    }

    private void checkSpeakerOverlap(Long speakerId, Long ignoreId,
                                     java.time.LocalDateTime start, java.time.LocalDateTime end) {
        List<Session> clashes = sessionRepository.findOverlappingForSpeaker(speakerId, ignoreId, start, end);
        if (!clashes.isEmpty()) {
            Session s = clashes.get(0);
            throw new BusinessRuleException(
                    "Speaker clash: '" + s.getSpeaker().getSpeakerName() + "' is already assigned to '"
                            + s.getSessionTitle() + "' from " + s.getStartDateTime() + " to " + s.getEndDateTime());
        }
    }
}
