package rw.easybook.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import rw.easybook.entity.Booking;

/** A booking as the React app shows it: flat, with the passenger name and the two towns. */
public record BookingResponse(
        Long id,
        Long userId,
        String passengerName,
        Long routeId,
        String from,
        String to,
        LocalDate date,
        String time,
        Integer seats,
        Integer total,
        LocalDateTime createdAt
) {
    public static BookingResponse from(Booking b) {
        return new BookingResponse(
                b.getId(),
                b.getUser().getId(),
                b.getUser().getName(),
                b.getRoute().getId(),
                b.getRoute().getOrigin(),
                b.getRoute().getDestination(),
                b.getTravelDate(),
                b.getDepartureTime(),
                b.getSeats(),
                b.getTotal(),
                b.getCreatedAt());
    }
}
