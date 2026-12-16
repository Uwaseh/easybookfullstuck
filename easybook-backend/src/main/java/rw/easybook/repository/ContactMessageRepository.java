package rw.easybook.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import rw.easybook.entity.ContactMessage;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {

    List<ContactMessage> findAllByOrderBySentAtDesc();
}
