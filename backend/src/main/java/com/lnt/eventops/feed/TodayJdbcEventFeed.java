package com.lnt.eventops.feed;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;
import java.sql.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Plain JDBC read path used by the today view and the Swing client. */
@Repository
public class TodayJdbcEventFeed implements EventFeed {
    private final String url, username, password;
    public TodayJdbcEventFeed(@Value("${spring.datasource.url}") String url,
            @Value("${spring.datasource.username}") String username,
            @Value("${spring.datasource.password}") String password) {
        this.url = url; this.username = username; this.password = password;
    }
    @Override public String name() { return "today"; }
    @Override public List<FeedEvent> find(LocalDate date) {
        String sql = "SELECT event_id, event_code, event_name, start_date, end_date FROM event " +
                "WHERE event_status = ? AND start_date <= ? AND end_date >= ? ORDER BY start_date, event_name";
        List<FeedEvent> events = new ArrayList<>();
        try (Connection connection = DriverManager.getConnection(url, username, password);
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, "PUBLISHED");
            statement.setDate(2, Date.valueOf(date));
            statement.setDate(3, Date.valueOf(date));
            try (ResultSet rows = statement.executeQuery()) {
                while (rows.next()) events.add(new FeedEvent(rows.getLong("event_id"),
                        rows.getString("event_code"), rows.getString("event_name"),
                        rows.getDate("start_date").toLocalDate(), rows.getDate("end_date").toLocalDate()));
            }
        } catch (SQLException ex) {
            throw new IllegalStateException("Unable to read today's events", ex);
        }
        return events;
    }
}
