package rw.easybook.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import rw.easybook.entity.ContactMessage;
import rw.easybook.exception.NotFoundException;
import rw.easybook.repository.ContactMessageRepository;

@Service
@Transactional
public class ContactMessageService {

    private final ContactMessageRepository messages;

    public ContactMessageService(ContactMessageRepository messages) {
        this.messages = messages;
    }

    @Transactional(readOnly = true)
    public List<ContactMessage> findAll() {
        return messages.findAllByOrderBySentAtDesc();
    }

    public ContactMessage create(ContactMessage message) {
        message.setId(null);
        message.setName(message.getName().trim());
        message.setEmail(message.getEmail().trim());
        message.setText(message.getText().trim());
        return messages.save(message);
    }

    public void delete(Long id) {
        ContactMessage message = messages.findById(id)
                .orElseThrow(() -> new NotFoundException("No message with id " + id + "."));
        messages.delete(message);
    }
}
