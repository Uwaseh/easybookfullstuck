package rw.easybook.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rw.easybook.dto.BookingRequest;
import rw.easybook.dto.BookingResponse;
import rw.easybook.entity.Booking;
import rw.easybook.entity.Role;
import rw.easybook.entity.Route;
import rw.easybook.entity.User;
import rw.easybook.exception.BadRequestException;
import rw.easybook.exception.NotFoundException;
import rw.easybook.repository.BookingRepository;
import rw.easybook.repository.RouteRepository;
import rw.easybook.repository.UserRepository;

@Service
@Transactional
public class BookingService {

    private final BookingRepository bookings;
    private final UserRepository users;
    private final RouteRepository routes;

    public BookingService(BookingRepository bookings, UserRepository users, RouteRepository routes) {
        this.bookings = bookings;
        this.users = users;
        this.routes = routes;
    }

    /** All bookings (admin), or only one passenger's bookings when userId is given. */
    @Transactional(readOnly = true)
    public List<BookingResponse> findAll(Long userId) {
        List<Booking> list = userId == null
                ? bookings.findAllByOrderByCreatedAtDesc()
                : bookings.findByUserIdOrderByTravelDateAscDepartureTimeAsc(userId);
        return list.stream().map(BookingResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse findById(Long id) {
        return BookingResponse.from(get(id));
    }

    public BookingResponse create(BookingRequest req) {
        if (req.userId() == null) {
            throw new BadRequestException("userId", "Login as a passenger to book.");
        }
        User user = users.findById(req.userId())
                .orElseThrow(() -> new NotFoundException("No user with id " + req.userId() + "."));
        if (user.getRole() != Role.PASSENGER) {
            throw new BadRequestException("userId", "Only passenger accounts can book tickets.");
        }
        Booking booking = new Booking();
        booking.setUser(user);
        fill(booking, req);
        return BookingResponse.from(bookings.save(booking));
    }

    /** Change the route, date, time or number of seats. The passenger stays the same. */
    public BookingResponse update(Long id, BookingRequest req) {
        Booking booking = get(id);
        fill(booking, req);
        return BookingResponse.from(bookings.save(booking));
    }

    public void delete(Long id) {
        bookings.delete(get(id));
    }

    private Booking get(Long id) {
        return bookings.findById(id).orElseThrow(() -> new NotFoundException("No booking with id " + id + "."));
    }

    private void fill(Booking booking, BookingRequest req) {
        Route route = routes.findById(req.routeId())
                .orElseThrow(() -> new BadRequestException("routeId", "This route no longer exists."));
        if (!route.hasDeparture(req.time())) {
            throw new BadRequestException("time",
                    "This route leaves only at " + route.getDepartures() + ".");
        }
        booking.setRoute(route);
        booking.setTravelDate(req.date());
        booking.setDepartureTime(req.time());
        booking.setSeats(req.seats());
        booking.setTotal(route.getPrice() * req.seats());
    }
}
