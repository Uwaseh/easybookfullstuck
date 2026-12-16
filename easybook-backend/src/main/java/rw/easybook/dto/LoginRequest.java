package rw.easybook.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import rw.easybook.entity.Role;

/** Body of POST /api/auth/login. */
public record LoginRequest(
        @NotBlank(message = "Enter your email.")
        @Email(message = "Enter a valid email, e.g. name@gmail.com.")
        String email,

        @NotBlank(message = "Enter your password.")
        String password,

        @NotNull(message = "Choose Passenger or Admin.")
        Role role
) {
}
