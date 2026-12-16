package rw.easybook.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

/**
 * Body of POST /api/bookings (userId required) and PUT /api/bookings/{id} (userId ignored).
 * Field names match the React app: { userId, routeId, date, time, seats }.
 */
public record BookingRequest(
        Long userId,

        @NotNull(message = "Choose a route.")
        Long routeId,

        @NotNull(message = "Choose a travel date.")
        @FutureOrPresent(message = "The date cannot be in the past.")
        LocalDate date,

        @NotBlank(message = "Choose a departure time.")
        @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Use a time like 06:00.")
        String time,

        @NotNull(message = "Choose between 1 and 10 seats.")
        @Min(value = 1, message = "Choose between 1 and 10 seats.")
        @Max(value = 10, message = "Choose between 1 and 10 seats.")
        Integer seats
) {
}
