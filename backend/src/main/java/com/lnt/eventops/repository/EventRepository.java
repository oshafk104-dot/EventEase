package com.lnt.eventops.repository;

import com.lnt.eventops.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    Optional<Event> findByEventCodeIgnoreCase(String eventCode);
    boolean existsByEventCodeIgnoreCase(String eventCode);
    boolean existsByEventCodeIgnoreCaseAndEventIdNot(String eventCode, Long eventId);
    List<Event> findByEventStatus(Event.EventStatus status);
}
