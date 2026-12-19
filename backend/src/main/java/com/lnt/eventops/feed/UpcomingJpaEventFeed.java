package com.lnt.eventops.feed;

import com.lnt.eventops.entity.Event;
import com.lnt.eventops.repository.EventRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Repository
public class UpcomingJpaEventFeed implements EventFeed {
    private final EventRepository events;
    public UpcomingJpaEventFeed(EventRepository events) { this.events = events; }
    @Override public String name() { return "upcoming"; }
    @Override public List<FeedEvent> find(LocalDate date) {
        return events.findByEventStatus(Event.EventStatus.PUBLISHED).stream()
                .filter(e -> e.getStartDate().isAfter(date))
                .sorted(Comparator.comparing(Event::getStartDate))
                .map(e -> new FeedEvent(e.getEventId(), e.getEventCode(), e.getEventName(), e.getStartDate(), e.getEndDate()))
                .collect(Collectors.toList());
    }
}
