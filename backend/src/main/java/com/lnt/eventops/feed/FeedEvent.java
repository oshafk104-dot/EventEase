package com.lnt.eventops.feed;

import java.time.LocalDate;

public class FeedEvent {
    private final Long eventId;
    private final String code;
    private final String name;
    private final LocalDate startDate;
    private final LocalDate endDate;
    public FeedEvent(Long eventId, String code, String name, LocalDate startDate, LocalDate endDate) {
        this.eventId = eventId; this.code = code; this.name = name;
        this.startDate = startDate; this.endDate = endDate;
    }
    public Long getEventId() { return eventId; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public LocalDate getStartDate() { return startDate; }
    public LocalDate getEndDate() { return endDate; }
}
