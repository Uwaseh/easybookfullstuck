package rw.easybook.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import rw.easybook.dto.StatsResponse;
import rw.easybook.entity.Role;
import rw.easybook.repository.BookingRepository;
import rw.easybook.repository.RouteRepository;
import rw.easybook.repository.UserRepository;

/** Totals for the admin dashboard tiles. */
@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final RouteRepository routes;
    private final UserRepository users;
    private final BookingRepository bookings;

    public StatsController(RouteRepository routes, UserRepository users, BookingRepository bookings) {
        this.routes = routes;
        this.users = users;
        this.bookings = bookings;
    }

    @GetMapping
    public StatsResponse stats() {
        return new StatsResponse(routes.count(), users.countByRole(Role.PASSENGER), bookings.count(),
                bookings.totalRevenue());
    }
}
