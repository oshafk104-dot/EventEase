package com.lnt.eventops.feed;

import java.time.LocalDate;
import java.util.List;

/** A date-based event feed. Implementations choose their own data access strategy. */
public interface EventFeed {
    String name();
    List<FeedEvent> find(LocalDate date);
}
