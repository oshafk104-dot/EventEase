package com.lnt.eventops.repository;

import com.lnt.eventops.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import javax.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Event e where e.eventId = :id")
    Optional<Event> findLockedById(@Param("id") Long id);
    Optional<Event> findByEventCodeIgnoreCase(String eventCode);
    boolean existsByEventCodeIgnoreCase(String eventCode);
    boolean existsByEventCodeIgnoreCaseAndEventIdNot(String eventCode, Long eventId);
    List<Event> findByEventStatus(Event.EventStatus status);
}
