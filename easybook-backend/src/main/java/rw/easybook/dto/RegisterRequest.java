package rw.easybook.dto;

import jakarta.validation.constraints.*;

/** Body of POST /api/auth/register and POST /api/users. */
public record RegisterRequest(
        @NotBlank(message = "Enter your full name.")
        @Pattern(regexp = "^[A-Za-z][A-Za-z' -]{2,}$", message = "Use letters only (at least 3).")
        String name,

        @NotBlank(message = "Enter your phone number.")
        @Pattern(regexp = "^\\s*07\\s*[2389](\\s*\\d){7}\\s*$", message = "Use a Rwandan number like 0788123456.")
        String phone,

        @NotBlank(message = "Enter your email.")
        @Email(regexp = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$", message = "Enter a valid email, e.g. name@gmail.com.")
        String email,

        @NotBlank(message = "Enter a password.")
        @Size(min = 6, max = 72, message = "Password must be at least 6 characters.")
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$", message = "Use both letters and numbers.")
        String password
) {
}
