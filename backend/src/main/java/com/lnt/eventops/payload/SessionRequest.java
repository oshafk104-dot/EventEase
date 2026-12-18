package com.lnt.eventops.payload;

import javax.validation.constraints.*;
import java.time.LocalDateTime;

/**
 * Request body for creating/updating a Session. References event, venue and
 * speaker by id (avoids nested-entity deserialization issues).
 */
public class SessionRequest {

    @NotNull(message = "Event id is required")
    private Long eventId;

    @NotNull(message = "Venue id is required")
    private Long venueId;

    @NotNull(message = "Speaker id is required")
    private Long speakerId;

    @NotBlank(message = "Session title is required")
    @Size(max = 150)
    private String sessionTitle;

    @NotNull(message = "Start date/time is required")
    private LocalDateTime startDateTime;

    @NotNull(message = "End date/time is required")
    private LocalDateTime endDateTime;

    @NotNull(message = "Session capacity is required")
    @Min(1)
    private Integer sessionCapacity;

    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
    public Long getVenueId() { return venueId; }
    public void setVenueId(Long venueId) { this.venueId = venueId; }
    public Long getSpeakerId() { return speakerId; }
    public void setSpeakerId(Long speakerId) { this.speakerId = speakerId; }
    public String getSessionTitle() { return sessionTitle; }
    public void setSessionTitle(String sessionTitle) { this.sessionTitle = sessionTitle; }
    public LocalDateTime getStartDateTime() { return startDateTime; }
    public void setStartDateTime(LocalDateTime startDateTime) { this.startDateTime = startDateTime; }
    public LocalDateTime getEndDateTime() { return endDateTime; }
    public void setEndDateTime(LocalDateTime endDateTime) { this.endDateTime = endDateTime; }
    public Integer getSessionCapacity() { return sessionCapacity; }
    public void setSessionCapacity(Integer sessionCapacity) { this.sessionCapacity = sessionCapacity; }
}
