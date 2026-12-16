package rw.easybook.service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rw.easybook.entity.Route;
import rw.easybook.exception.BadRequestException;
import rw.easybook.exception.ConflictException;
import rw.easybook.exception.NotFoundException;
import rw.easybook.repository.BookingRepository;
import rw.easybook.repository.RouteRepository;

@Service
@Transactional
public class RouteService {

    private final RouteRepository routes;
    private final BookingRepository bookings;

    public RouteService(RouteRepository routes, BookingRepository bookings) {
        this.routes = routes;
        this.bookings = bookings;
    }

    @Transactional(readOnly = true)
    public List<Route> findAll(String search) {
        if (search == null || search.isBlank()) {
            return routes.findAllByOrderByOriginAscDestinationAsc();
        }
        String q = search.trim();
        return routes.findByOriginContainingIgnoreCaseOrDestinationContainingIgnoreCaseOrderByOriginAsc(q, q);
    }

    @Transactional(readOnly = true)
    public Route findById(Long id) {
        return routes.findById(id).orElseThrow(() -> new NotFoundException("No route with id " + id + "."));
    }

    public Route create(Route input) {
        clean(input);
        if (routes.existsByOriginIgnoreCaseAndDestinationIgnoreCase(input.getOrigin(), input.getDestination())) {
            throw new ConflictException("to", "This route already exists.");
        }
        input.setId(null);
        return routes.save(input);
    }

    public Route update(Long id, Route input) {
        Route route = findById(id);
        clean(input);
        if (routes.existsByOriginIgnoreCaseAndDestinationIgnoreCaseAndIdNot(
                input.getOrigin(), input.getDestination(), id)) {
            throw new ConflictException("to", "This route already exists.");
        }
        route.setOrigin(input.getOrigin());
        route.setDestination(input.getDestination());
        route.setDepartures(input.getDepartures());
        route.setPrice(input.getPrice());
        return routes.save(route);
    }

    public void delete(Long id) {
        Route route = findById(id);
        long count = bookings.countByRouteId(id);
        if (count > 0) {
            throw new ConflictException(null,
                    "This route has " + count + " booking(s). Cancel them before removing the route.");
        }
        routes.delete(route);
    }

    /** Trims the towns, checks they differ and tidies the times to "06:00, 13:00". */
    private static void clean(Route r) {
        r.setOrigin(r.getOrigin().trim());
        r.setDestination(r.getDestination().trim());
        if (r.getOrigin().equalsIgnoreCase(r.getDestination())) {
            throw new BadRequestException("to", "Must be different from \"From\".");
        }
        r.setDepartures(Arrays.stream(r.getDepartures().split(","))
                .map(String::trim).filter(t -> !t.isEmpty()).distinct().sorted()
                .collect(Collectors.joining(", ")));
    }
}
