package rw.easybook.entity;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

/** A message sent from the Contact page. Mapped to the "contact_messages" table. */
@Entity
@JsonPropertyOrder({"id"})
@Table(name = "contact_messages")
public class ContactMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Enter your name.")
    @Pattern(regexp = "^[A-Za-z][A-Za-z' -]{2,}$", message = "Use letters only (at least 3).")
    @Column(nullable = false, length = 80)
    private String name;

    @NotBlank(message = "Enter your email.")
    @Email(regexp = "^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$", message = "Enter a valid email, e.g. name@gmail.com.")
    @Column(nullable = false, length = 120)
    private String email;

    @NotBlank(message = "Write at least 10 characters.")
    @Size(min = 10, max = 2000, message = "Write between 10 and 2000 characters.")
    @Column(nullable = false, length = 2000)
    private String text;

    @Column(name = "sent_at", nullable = false, updatable = false)
    private LocalDateTime sentAt;

    @PrePersist
    void onCreate() {
        sentAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public LocalDateTime getSentAt() { return sentAt; }
}
