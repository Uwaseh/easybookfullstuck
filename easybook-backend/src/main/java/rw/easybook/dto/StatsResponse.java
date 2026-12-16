package rw.easybook.dto;

/** Numbers for the admin dashboard tiles. */
public record StatsResponse(long routes, long passengers, long bookings, long revenue) {
}
