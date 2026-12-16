package rw.easybook.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;

/**
 * A bus route between two towns, e.g. Kigali -> Huye, with its departure times and ticket price.
 * Mapped to the "routes" table. In JSON the towns are called "from" and "to" (like the React app).
 */
@Entity
@JsonPropertyOrder({"id"})
@Table(name = "routes", uniqueConstraints = @UniqueConstraint(name = "uk_routes_origin_destination",
        columnNames = {"origin", "destination"}))
public class Route {

    public static final String TOWN_PATTERN = "^[A-Za-z][A-Za-z' -]{2,}$";
    public static final String TIMES_PATTERN = "^([01]\\d|2[0-3]):[0-5]\\d(\\s*,\\s*([01]\\d|2[0-3]):[0-5]\\d)*$";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonProperty("from")
    @NotBlank(message = "Enter the starting town.")
    @Pattern(regexp = TOWN_PATTERN, message = "Use letters only (at least 3).")
    @Column(nullable = false, length = 50)
    private String origin;

    @JsonProperty("to")
    @NotBlank(message = "Enter the destination.")
    @Pattern(regexp = TOWN_PATTERN, message = "Use letters only (at least 3).")
    @Column(nullable = false, length = 50)
    private String destination;

    /** Comma-separated 24-hour times, e.g. "06:00, 13:00". */
    @NotBlank(message = "Enter at least one time.")
    @Pattern(regexp = TIMES_PATTERN, message = "Use 24-hour times like 06:00, 13:00.")
    @Column(nullable = false, length = 200)
    private String departures;

    /** Ticket price for one seat, in Rwandan francs. */
    @NotNull(message = "Enter a price.")
    @Min(value = 500, message = "Price must be between 500 and 50,000 RWF.")
    @Max(value = 50000, message = "Price must be between 500 and 50,000 RWF.")
    @Column(nullable = false)
    private Integer price;

    public Route() {
    }

    public Route(String origin, String destination, String departures, Integer price) {
        this.origin = origin;
        this.destination = destination;
        this.departures = departures;
        this.price = price;
    }

    /** True when the given time (e.g. "13:00") is one of this route's departures. */
    public boolean hasDeparture(String time) {
        for (String t : departures.split(",")) {
            if (t.trim().equals(time)) return true;
        }
        return false;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }
    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }
    public String getDepartures() { return departures; }
    public void setDepartures(String departures) { this.departures = departures; }
    public Integer getPrice() { return price; }
    public void setPrice(Integer price) { this.price = price; }
}
