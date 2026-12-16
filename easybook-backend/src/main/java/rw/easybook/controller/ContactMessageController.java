package rw.easybook.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import rw.easybook.entity.ContactMessage;
import rw.easybook.service.ContactMessageService;

/** Messages from the Contact page: anyone can send, the admin reads and deletes them. */
@RestController
@RequestMapping("/api/messages")
public class ContactMessageController {

    private final ContactMessageService messageService;

    public ContactMessageController(ContactMessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping
    public List<ContactMessage> list() {
        return messageService.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ContactMessage create(@Valid @RequestBody ContactMessage message) {
        return messageService.create(message);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        messageService.delete(id);
    }
}
