package com.lnt.eventops.payload;

import com.lnt.eventops.entity.Event;
import java.util.List;
import java.util.Map;

/**
 * Aggregated counts/summary returned by GET /api/dashboard/summary.
 */
public class DashboardSummary {
    private long venueCount;
    private long eventCount;
    private long speakerCount;
    private long sessionCount;
    private long registrationCount;
    private long activeRegistrationCount;
    private long cancelledRegistrationCount;
    private List<EventLite> upcomingEvents;
    private Map<String, Long> eventsByStatus;

    public static class EventLite {
        private Long eventId;
        private String eventCode;
        private String eventName;
        private String eventType;
        private java.time.LocalDate startDate;
        private java.time.LocalDate endDate;
        private Event.EventStatus eventStatus;
        private long registrationCount;
        private long activeCount;
        private Integer eventCapacity;

        public EventLite(Long eventId, String eventCode, String eventName, String eventType,
                          java.time.LocalDate startDate, java.time.LocalDate endDate,
                          Event.EventStatus eventStatus, long registrationCount,
                          long activeCount, Integer eventCapacity) {
            this.eventId = eventId;
            this.eventCode = eventCode;
            this.eventName = eventName;
            this.eventType = eventType;
            this.startDate = startDate;
            this.endDate = endDate;
            this.eventStatus = eventStatus;
            this.registrationCount = registrationCount;
            this.activeCount = activeCount;
            this.eventCapacity = eventCapacity;
        }
        public Long getEventId() { return eventId; }
        public String getEventCode() { return eventCode; }
        public String getEventName() { return eventName; }
        public String getEventType() { return eventType; }
        public java.time.LocalDate getStartDate() { return startDate; }
        public java.time.LocalDate getEndDate() { return endDate; }
        public Event.EventStatus getEventStatus() { return eventStatus; }
        public long getRegistrationCount() { return registrationCount; }
        public long getActiveCount() { return activeCount; }
        public Integer getEventCapacity() { return eventCapacity; }
    }

    public long getVenueCount() { return venueCount; }
    public void setVenueCount(long v) { this.venueCount = v; }
    public long getEventCount() { return eventCount; }
    public void setEventCount(long v) { this.eventCount = v; }
    public long getSpeakerCount() { return speakerCount; }
    public void setSpeakerCount(long v) { this.speakerCount = v; }
    public long getSessionCount() { return sessionCount; }
    public void setSessionCount(long v) { this.sessionCount = v; }
    public long getRegistrationCount() { return registrationCount; }
    public void setRegistrationCount(long v) { this.registrationCount = v; }
    public long getActiveRegistrationCount() { return activeRegistrationCount; }
    public void setActiveRegistrationCount(long v) { this.activeRegistrationCount = v; }
    public long getCancelledRegistrationCount() { return cancelledRegistrationCount; }
    public void setCancelledRegistrationCount(long v) { this.cancelledRegistrationCount = v; }
    public List<EventLite> getUpcomingEvents() { return upcomingEvents; }
    public void setUpcomingEvents(List<EventLite> v) { this.upcomingEvents = v; }
    public Map<String, Long> getEventsByStatus() { return eventsByStatus; }
    public void setEventsByStatus(Map<String, Long> v) { this.eventsByStatus = v; }
}
