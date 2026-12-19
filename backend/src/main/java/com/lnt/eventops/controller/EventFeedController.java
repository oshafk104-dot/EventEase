package com.lnt.eventops.controller;

import com.lnt.eventops.feed.EventFeed;
import com.lnt.eventops.feed.FeedEvent;
import com.lnt.eventops.exception.ResourceNotFoundException;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/event-feed")
public class EventFeedController {
    private final List<EventFeed> feeds;
    public EventFeedController(List<EventFeed> feeds) { this.feeds = feeds; }
    @GetMapping("/{name}")
    public List<FeedEvent> feed(@PathVariable String name) {
        return feeds.stream().filter(f -> f.name().equals(name)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Feed not found")).find(LocalDate.now());
    }
    @GetMapping(value = "/today.tsv", produces = "text/plain")
    public String todayTsv() {
        return feed("today").stream().map(e -> clean(e.getCode()) + "\t" + clean(e.getName()) + "\t"
                + e.getStartDate() + "\t" + e.getEndDate()).collect(Collectors.joining("\n"));
    }
    private String clean(String value) { return value == null ? "" : value.replaceAll("[\\r\\n\\t]", " "); }
}
