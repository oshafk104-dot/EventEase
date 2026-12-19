package com.lnt.eventops.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PortalPageController {
    @GetMapping({"/dashboard", "/login", "/events", "/venues", "/speakers", "/sessions", "/registrations", "/my-events"})
    public String page() {
        return "forward:/index.html";
    }
}
