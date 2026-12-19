package com.lnt.eventops.service;

import com.lnt.eventops.entity.*;
import com.lnt.eventops.exception.BusinessRuleException;
import com.lnt.eventops.payload.*;
import com.lnt.eventops.repository.*;
import org.junit.jupiter.api.Test;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PortalRulesTest {
    private final EventRepository events = mock(EventRepository.class);
    private final VenueRepository venues = mock(VenueRepository.class);
    private final SpeakerRepository speakers = mock(SpeakerRepository.class);
    private final SessionRepository sessions = mock(SessionRepository.class);
    private final RegistrationRepository registrations = mock(RegistrationRepository.class);
    private final SessionService scheduling = new SessionService(sessions, events, venues, speakers);
    private final LocalDateTime start = LocalDateTime.of(2027, 1, 12, 10, 0);

    private SessionRequest request() {
        Event event = new Event();
        event.setStartDate(LocalDate.of(2027, 1, 12)); event.setEndDate(LocalDate.of(2027, 1, 12));
        Venue venue = new Venue(); venue.setVenueId(2L); venue.setVenueName("Hall");
        Speaker speaker = new Speaker(); speaker.setSpeakerId(3L); speaker.setSpeakerName("Speaker");
        when(events.findById(1L)).thenReturn(Optional.of(event));
        when(venues.findById(2L)).thenReturn(Optional.of(venue));
        when(speakers.findById(3L)).thenReturn(Optional.of(speaker));
        SessionRequest req = new SessionRequest();
        req.setEventId(1L); req.setVenueId(2L); req.setSpeakerId(3L);
        req.setStartDateTime(start); req.setEndDateTime(start.plusHours(1));
        req.setSessionTitle("Workshop"); req.setSessionCapacity(20);
        return req;
    }
    @Test void rejectsReversedTimes() {
        SessionRequest req = request(); req.setEndDateTime(start.minusMinutes(1));
        assertThrows(BusinessRuleException.class, () -> scheduling.create(req));
        verify(sessions, never()).save(any());
    }
    @Test void rejectsVenueClash() {
        SessionRequest req = request();
        Session clash = new Session(); Venue venue = new Venue(); venue.setVenueName("Hall");
        clash.setVenue(venue); clash.setSessionTitle("Existing");
        when(sessions.findOverlappingForVenue(2L, 0L, start, start.plusHours(1))).thenReturn(List.of(clash));
        assertTrue(assertThrows(BusinessRuleException.class, () -> scheduling.create(req)).getMessage().contains("Venue clash"));
        verify(sessions, never()).save(any());
    }
    @Test void rejectsSpeakerClash() {
        SessionRequest req = request();
        Session clash = new Session(); Speaker speaker = new Speaker(); speaker.setSpeakerName("Speaker");
        clash.setSpeaker(speaker); clash.setSessionTitle("Existing");
        when(sessions.findOverlappingForSpeaker(3L, 0L, start, start.plusHours(1))).thenReturn(List.of(clash));
        assertTrue(assertThrows(BusinessRuleException.class, () -> scheduling.create(req)).getMessage().contains("Speaker clash"));
        verify(sessions, never()).save(any());
    }
    @Test void rejectsFullEvent() {
        Event event = new Event(); event.setEventId(1L); event.setEventName("Summit"); event.setEventCapacity(2);
        when(events.findLockedById(1L)).thenReturn(Optional.of(event));
        when(registrations.countByEvent_EventIdAndRegistrationStatus(1L, Registration.RegistrationStatus.ACTIVE)).thenReturn(2L);
        RegistrationRequest req = new RegistrationRequest(); req.setEventId(1L);
        assertThrows(BusinessRuleException.class, () -> new RegistrationService(registrations, events).create(req));
        verify(registrations, never()).save(any());
    }
    @Test void csvEscapesQuotesAndFormulas() {
        Registration r = new Registration(); r.setAttendeeName("=SUM(\"x\")");
        String csv = new String(new RegistrationCsvService().export(List.of(r)), java.nio.charset.StandardCharsets.UTF_8);
        assertTrue(csv.contains("\"'=SUM(\"\"x\"\")\""));
    }
}
