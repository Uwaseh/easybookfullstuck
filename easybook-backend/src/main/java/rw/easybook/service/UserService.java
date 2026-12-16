package rw.easybook.service;

import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rw.easybook.dto.LoginRequest;
import rw.easybook.dto.RegisterRequest;
import rw.easybook.dto.UserUpdateRequest;
import rw.easybook.entity.Role;
import rw.easybook.entity.User;
import rw.easybook.exception.ConflictException;
import rw.easybook.exception.NotFoundException;
import rw.easybook.exception.UnauthorizedException;
import rw.easybook.repository.BookingRepository;
import rw.easybook.repository.UserRepository;

@Service
@Transactional
public class UserService {

    private final UserRepository users;
    private final BookingRepository bookings;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository users, BookingRepository bookings, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.bookings = bookings;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<User> findAll(Role role) {
        return role == null ? users.findAll() : users.findByRoleOrderByNameAsc(role);
    }

    @Transactional(readOnly = true)
    public User findById(Long id) {
        return users.findById(id).orElseThrow(() -> new NotFoundException("No user with id " + id + "."));
    }

    /** New passenger account (Register page). */
    public User register(RegisterRequest req) {
        String email = req.email().trim();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("email", "This email already has an account.");
        }
        User user = new User(req.name().trim(), cleanPhone(req.phone()), email,
                passwordEncoder.encode(req.password()), Role.PASSENGER);
        return users.save(user);
    }

    /** Checks email, password and the chosen role, like the React login form. */
    @Transactional(readOnly = true)
    public User login(LoginRequest req) {
        User user = users.findByEmailIgnoreCase(req.email().trim())
                .filter(u -> passwordEncoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new UnauthorizedException("Wrong email or password."));
        if (user.getRole() != req.role()) {
            throw new UnauthorizedException(req.role() == Role.ADMIN
                    ? "This account is not an admin account. Choose \"Passenger\"."
                    : "This is an admin account. Choose \"Admin\".");
        }
        return user;
    }

    public User update(Long id, UserUpdateRequest req) {
        User user = findById(id);
        String email = req.email().trim();
        if (users.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new ConflictException("email", "This email already has an account.");
        }
        user.setName(req.name().trim());
        user.setPhone(cleanPhone(req.phone()));
        user.setEmail(email);
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        return users.save(user);
    }

    public void delete(Long id) {
        User user = findById(id);
        if (bookings.countByUserId(id) > 0) {
            throw new ConflictException(null, "This passenger still has bookings. Cancel them first.");
        }
        users.delete(user);
    }

    private static String cleanPhone(String phone) {
        return phone.replaceAll("\\s", "");
    }
}
