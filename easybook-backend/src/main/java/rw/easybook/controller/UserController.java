package rw.easybook.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import rw.easybook.dto.RegisterRequest;
import rw.easybook.dto.UserUpdateRequest;
import rw.easybook.entity.Role;
import rw.easybook.entity.User;
import rw.easybook.service.UserService;

/** CRUD for user accounts. GET /api/users?role=passenger lists the passengers. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<User> list(@RequestParam(required = false) String role) {
        return userService.findAll(role == null ? null : Role.fromJson(role));
    }

    @GetMapping("/{id}")
    public User get(@PathVariable Long id) {
        return userService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public User create(@Valid @RequestBody RegisterRequest request) {
        return userService.register(request);
    }

    @PutMapping("/{id}")
    public User update(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest request) {
        return userService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        userService.delete(id);
    }
}
