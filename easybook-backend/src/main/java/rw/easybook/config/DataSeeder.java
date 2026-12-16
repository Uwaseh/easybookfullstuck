package rw.easybook.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import rw.easybook.entity.Role;
import rw.easybook.entity.Route;
import rw.easybook.entity.User;
import rw.easybook.repository.RouteRepository;
import rw.easybook.repository.UserRepository;

/** On first start (empty tables) adds the demo accounts and three routes. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository users;
    private final RouteRepository routes;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository users, RouteRepository routes, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.routes = routes;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!users.existsByEmailIgnoreCase("admin@easybook.rw")) {
            users.save(new User("EasyBook Admin", "0788123456", "admin@easybook.rw",
                    passwordEncoder.encode("admin123"), Role.ADMIN));
            log.info("Demo admin added: admin@easybook.rw / admin123");
        }
        if (!users.existsByEmailIgnoreCase("passenger@easybook.rw")) {
            users.save(new User("Demo Passenger", "0788000111", "passenger@easybook.rw",
                    passwordEncoder.encode("pass123"), Role.PASSENGER));
            log.info("Demo passenger added: passenger@easybook.rw / pass123");
        }
        if (routes.count() == 0) {
            routes.save(new Route("Kigali", "Huye", "06:00, 13:00", 3000));
            routes.save(new Route("Kigali", "Musanze", "07:00, 15:00", 3500));
            routes.save(new Route("Kigali", "Rubavu", "06:30, 16:00", 4500));
            log.info("Demo routes added");
        }
    }
}
