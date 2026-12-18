package com.lnt.eventops;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Event Operations Portal - Spring Boot entry point.
 * Exposes REST APIs under /api/* that the Angular frontend consumes.
 */
@SpringBootApplication
public class EventOpsApplication {
    public static void main(String[] args) {
        SpringApplication.run(EventOpsApplication.class, args);
    }
}
