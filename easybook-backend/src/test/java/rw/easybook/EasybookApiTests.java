package rw.easybook;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import rw.easybook.repository.BookingRepository;
import rw.easybook.repository.RouteRepository;
import rw.easybook.repository.UserRepository;

/**
 * Calls the REST API the same way React does and checks the answers,
 * for working operations (CRUD) and for invalid input.
 */
@SpringBootTest
@AutoConfigureMockMvc
class EasybookApiTests {

    @Autowired MockMvc mvc;
    @Autowired BookingRepository bookings;
    @Autowired RouteRepository routes;
    @Autowired UserRepository users;

    private Long passengerId;
    private Long kigaliHuyeId;

    @BeforeEach
    void setUp() {
        bookings.deleteAll();
        passengerId = users.findByEmailIgnoreCase("passenger@easybook.rw").orElseThrow().getId();
        kigaliHuyeId = routes.findAll().stream()
                .filter(r -> r.getDestination().equals("Huye")).findFirst().orElseThrow().getId();
    }

    private ResultActions send(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder req,
                               String json) throws Exception {
        return mvc.perform(req.contentType(MediaType.APPLICATION_JSON).content(json));
    }

    private static String tomorrow() {
        return LocalDate.now().plusDays(1).toString();
    }

    // ---------- Routes ----------

    @Test
    void listsTheDemoRoutes() throws Exception {
        mvc.perform(get("/api/routes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].to", hasItems("Huye", "Musanze", "Rubavu")));
    }

    @Test
    void routeCrudWorks() throws Exception {
        String body = send(post("/api/routes"),
                "{\"from\":\"Muhanga\",\"to\":\"Karongi\",\"departures\":\"14:00, 08:00\",\"price\":2500}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.departures").value("08:00, 14:00"))
                .andReturn().getResponse().getContentAsString();
        String id = body.replaceAll(".*\"id\":(\\d+).*", "$1");

        mvc.perform(get("/api/routes/" + id)).andExpect(jsonPath("$.from").value("Muhanga"));

        send(put("/api/routes/" + id),
                "{\"from\":\"Muhanga\",\"to\":\"Karongi\",\"departures\":\"09:00\",\"price\":2800}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(2800));

        mvc.perform(delete("/api/routes/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/routes/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsInvalidRoute() throws Exception {
        send(post("/api/routes"), "{\"from\":\"K1\",\"to\":\"\",\"departures\":\"25:00\",\"price\":100}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.from").exists())
                .andExpect(jsonPath("$.errors.to").exists())
                .andExpect(jsonPath("$.errors.departures").exists())
                .andExpect(jsonPath("$.errors.price").exists());
    }

    @Test
    void rejectsDuplicateRoute() throws Exception {
        send(post("/api/routes"), "{\"from\":\"kigali\",\"to\":\"HUYE\",\"departures\":\"08:00\",\"price\":3000}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errors.to").value("This route already exists."));
    }

    // ---------- Users ----------

    @Test
    void registerThenLogin() throws Exception {
        send(post("/api/auth/register"),
                "{\"name\":\"Aline Uwase\",\"phone\":\"0788 555 444\",\"email\":\"aline@gmail.com\",\"password\":\"aline123\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("passenger"))
                .andExpect(jsonPath("$.phone").value("0788555444"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        send(post("/api/auth/login"), "{\"email\":\"ALINE@gmail.com\",\"password\":\"aline123\",\"role\":\"passenger\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Aline Uwase"));
    }

    @Test
    void rejectsInvalidRegistration() throws Exception {
        send(post("/api/auth/register"), "{\"name\":\"A\",\"phone\":\"12345\",\"email\":\"nope\",\"password\":\"abcdef\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.phone").exists())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").value("Use both letters and numbers."));
    }

    @Test
    void rejectsUsedEmail() throws Exception {
        send(post("/api/auth/register"),
                "{\"name\":\"Someone Else\",\"phone\":\"0788111222\",\"email\":\"passenger@easybook.rw\",\"password\":\"abc123\"}")
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsWrongPasswordAndWrongRole() throws Exception {
        send(post("/api/auth/login"), "{\"email\":\"admin@easybook.rw\",\"password\":\"wrong1\",\"role\":\"admin\"}")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Wrong email or password."));
        send(post("/api/auth/login"), "{\"email\":\"admin@easybook.rw\",\"password\":\"admin123\",\"role\":\"passenger\"}")
                .andExpect(status().isUnauthorized());
    }

    // ---------- Bookings ----------

    @Test
    void bookingCrudWorks() throws Exception {
        String body = send(post("/api/bookings"), "{\"userId\":" + passengerId + ",\"routeId\":" + kigaliHuyeId
                + ",\"date\":\"" + tomorrow() + "\",\"time\":\"06:00\",\"seats\":2}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(6000))
                .andExpect(jsonPath("$.passengerName").value("Demo Passenger"))
                .andReturn().getResponse().getContentAsString();
        String id = body.replaceAll("^\\{\"id\":(\\d+).*", "$1");

        mvc.perform(get("/api/bookings?userId=" + passengerId))
                .andExpect(jsonPath("$", hasSize(1)));

        send(put("/api/bookings/" + id), "{\"routeId\":" + kigaliHuyeId
                + ",\"date\":\"" + tomorrow() + "\",\"time\":\"13:00\",\"seats\":3}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.time").value("13:00"))
                .andExpect(jsonPath("$.total").value(9000));

        // A route with bookings cannot be removed
        mvc.perform(delete("/api/routes/" + kigaliHuyeId)).andExpect(status().isConflict());

        mvc.perform(delete("/api/bookings/" + id)).andExpect(status().isNoContent());
        mvc.perform(get("/api/bookings/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsInvalidBooking() throws Exception {
        send(post("/api/bookings"), "{\"userId\":" + passengerId + ",\"routeId\":" + kigaliHuyeId
                + ",\"date\":\"2020-01-01\",\"time\":\"06:00\",\"seats\":11}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.date").value("The date cannot be in the past."))
                .andExpect(jsonPath("$.errors.seats").exists());
    }

    @Test
    void rejectsTimeTheRouteDoesNotHave() throws Exception {
        send(post("/api/bookings"), "{\"userId\":" + passengerId + ",\"routeId\":" + kigaliHuyeId
                + ",\"date\":\"" + tomorrow() + "\",\"time\":\"09:00\",\"seats\":1}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.time").exists());
    }

    @Test
    void rejectsBrokenJsonAndUnknownIds() throws Exception {
        send(post("/api/bookings"), "{\"seats\":\"many\"").andExpect(status().isBadRequest());
        mvc.perform(get("/api/routes/abc")).andExpect(status().isBadRequest());
        mvc.perform(get("/api/routes/99999")).andExpect(status().isNotFound());
    }

    // ---------- Contact messages ----------

    @Test
    void savesContactMessageAndRejectsShortOne() throws Exception {
        send(post("/api/messages"), "{\"name\":\"Jean Paul\",\"email\":\"jp@gmail.com\",\"text\":\"Is there wifi on the bus?\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists());
        send(post("/api/messages"), "{\"name\":\"Jean Paul\",\"email\":\"jp@gmail.com\",\"text\":\"Hi\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.text").exists());
    }
}
