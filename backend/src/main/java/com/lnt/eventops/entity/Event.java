package com.lnt.eventops.entity;

import javax.persistence.*;
import javax.validation.constraints.*;

/**
 * Event master: a conference / workshop / internal event that contains
 * multiple sessions and registrations.
 */
@Entity
@Table(name = "event")
public class Event {

    public enum EventStatus {
        DRAFT, PUBLISHED, ONGOING, COMPLETED, CANCELLED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "event_id")
    private Long eventId;

    @NotBlank(message = "Event code is required")
    @Size(max = 20, message = "Event code must be at most 20 characters")
    @Column(name = "event_code", unique = true, nullable = false)
    private String eventCode;

    @NotBlank(message = "Event name is required")
    @Size(max = 150, message = "Event name must be at most 150 characters")
    @Column(name = "event_name", nullable = false)
    private String eventName;

    @Size(max = 60)
    @Column(name = "event_type")
    private String eventType;

    @NotNull(message = "Start date is required")
    @Column(name = "start_date", nullable = false)
    private java.time.LocalDate startDate;

    @NotNull(message = "End date is required")
    @Column(name = "end_date", nullable = false)
    private java.time.LocalDate endDate;

    @Size(max = 500)
    @Column(name = "description")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_status", nullable = false)
    private EventStatus eventStatus = EventStatus.DRAFT;

    @NotNull(message = "Event capacity policy is required")
    @Min(value = 1, message = "Event capacity must be at least 1")
    @Column(name = "event_capacity", nullable = false)
    private Integer eventCapacity;

    public Event() {}

    // ----- getters / setters -----
    public Long getEventId() { return eventId; }
    public void setEventId(Long eventId) { this.eventId = eventId; }
    public String getEventCode() { return eventCode; }
    public void setEventCode(String eventCode) { this.eventCode = eventCode; }
    public String getEventName() { return eventName; }
    public void setEventName(String eventName) { this.eventName = eventName; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public java.time.LocalDate getStartDate() { return startDate; }
    public void setStartDate(java.time.LocalDate startDate) { this.startDate = startDate; }
    public java.time.LocalDate getEndDate() { return endDate; }
    public void setEndDate(java.time.LocalDate endDate) { this.endDate = endDate; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public EventStatus getEventStatus() { return eventStatus; }
    public void setEventStatus(EventStatus eventStatus) { this.eventStatus = eventStatus; }
    public Integer getEventCapacity() { return eventCapacity; }
    public void setEventCapacity(Integer eventCapacity) { this.eventCapacity = eventCapacity; }
}
