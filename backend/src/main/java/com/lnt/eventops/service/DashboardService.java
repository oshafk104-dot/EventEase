package com.lnt.eventops.service;

import com.lnt.eventops.entity.Event;
import com.lnt.eventops.entity.Registration;
import com.lnt.eventops.payload.DashboardSummary;
import com.lnt.eventops.repository.VenueRepository;
import com.lnt.eventops.repository.SpeakerRepository;
import com.lnt.eventops.repository.SessionRepository;
import com.lnt.eventops.repository.RegistrationRepository;
import com.lnt.eventops.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final VenueRepository venueRepository;
    private final SpeakerRepository speakerRepository;
    private final SessionRepository sessionRepository;
    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;

    public DashboardService(VenueRepository venueRepository,
                            SpeakerRepository speakerRepository,
                            SessionRepository sessionRepository,
                            RegistrationRepository registrationRepository,
                            EventRepository eventRepository) {
        this.venueRepository = venueRepository;
        this.speakerRepository = speakerRepository;
        this.sessionRepository = sessionRepository;
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
    }

    public DashboardSummary summary() {
        DashboardSummary s = new DashboardSummary();
        s.setVenueCount(venueRepository.count());
        s.setSpeakerCount(speakerRepository.count());
        s.setSessionCount(sessionRepository.count());
        // Active / cancelled / total registration counts (cancelled do not count as active).
        long active = registrationRepository.findAll().stream()
                .filter(r -> r.getRegistrationStatus() == Registration.RegistrationStatus.ACTIVE).count();
        long cancelled = registrationRepository.findAll().stream()
                .filter(r -> r.getRegistrationStatus() == Registration.RegistrationStatus.CANCELLED).count();
        s.setActiveRegistrationCount(active);
        s.setCancelledRegistrationCount(cancelled);
        s.setRegistrationCount(active + cancelled
                + registrationRepository.findAll().stream()
                    .filter(r -> r.getRegistrationStatus() == Registration.RegistrationStatus.WAITLIST).count());

        List<Event> events = eventRepository.findAll();
        s.setEventCount(events.size());

        // events by status
        Map<String, Long> byStatus = events.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getEventStatus() == null ? "UNKNOWN" : e.getEventStatus().name(),
                        Collectors.counting()));
        s.setEventsByStatus(byStatus);

        // upcoming: start date >= today and status PUBLISHED/ONGOING
        LocalDate today = LocalDate.now();
        List<DashboardSummary.EventLite> upcoming = events.stream()
                .filter(e -> e.getStartDate() != null && !e.getStartDate().isBefore(today)
                        && (e.getEventStatus() == Event.EventStatus.PUBLISHED
                            || e.getEventStatus() == Event.EventStatus.ONGOING))
                .sorted(Comparator.comparing(Event::getStartDate))
                .limit(10)
                .map(e -> new DashboardSummary.EventLite(
                        e.getEventId(), e.getEventCode(), e.getEventName(), e.getEventType(),
                        e.getStartDate(), e.getEndDate(), e.getEventStatus(),
                        registrationRepository.countByEvent_EventId(e.getEventId()),
                        registrationRepository.countByEvent_EventIdAndRegistrationStatus(
                                e.getEventId(), Registration.RegistrationStatus.ACTIVE),
                        e.getEventCapacity()))
                .collect(Collectors.toList());
        s.setUpcomingEvents(upcoming);

        return s;
    }
}
