package com.lnt.eventops.entity;

import javax.persistence.*;
import javax.validation.constraints.*;

/**
 * Session: belongs to one event and is scheduled at one venue with one speaker.
 * Venue and speaker schedule overlaps are rejected by the service layer.
 */
@Entity
@Table(name = "session")
public class Session {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "session_id")
    private Long sessionId;

    @NotNull(message = "Event is required")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @NotNull(message = "Venue is required")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "venue_id", nullable = false)
    private Venue venue;

    @NotNull(message = "Speaker is required")
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "speaker_id", nullable = false)
    private Speaker speaker;

    @NotBlank(message = "Session title is required")
    @Size(max = 150, message = "Session title must be at most 150 characters")
    @Column(name = "session_title", nullable = false)
    private String sessionTitle;

    @NotNull(message = "Start date/time is required")
    @Column(name = "start_date_time", nullable = false)
    private java.time.LocalDateTime startDateTime;

    @NotNull(message = "End date/time is required")
    @Column(name = "end_date_time", nullable = false)
    private java.time.LocalDateTime endDateTime;

    @NotNull(message = "Session capacity is required")
    @Min(value = 1, message = "Session capacity must be at least 1")
    @Column(name = "session_capacity", nullable = false)
    private Integer sessionCapacity;

    public Session() {}

    // ----- getters / setters -----
    public Long getSessionId() { return sessionId; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }
    public Event getEvent() { return event; }
    public void setEvent(Event event) { this.event = event; }
    public Venue getVenue() { return venue; }
    public void setVenue(Venue venue) { this.venue = venue; }
    public Speaker getSpeaker() { return speaker; }
    public void setSpeaker(Speaker speaker) { this.speaker = speaker; }
    public String getSessionTitle() { return sessionTitle; }
    public void setSessionTitle(String sessionTitle) { this.sessionTitle = sessionTitle; }
    public java.time.LocalDateTime getStartDateTime() { return startDateTime; }
    public void setStartDateTime(java.time.LocalDateTime startDateTime) { this.startDateTime = startDateTime; }
    public java.time.LocalDateTime getEndDateTime() { return endDateTime; }
    public void setEndDateTime(java.time.LocalDateTime endDateTime) { this.endDateTime = endDateTime; }
    public Integer getSessionCapacity() { return sessionCapacity; }
    public void setSessionCapacity(Integer sessionCapacity) { this.sessionCapacity = sessionCapacity; }
}
