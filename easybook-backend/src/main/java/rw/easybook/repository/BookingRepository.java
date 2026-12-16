package rw.easybook.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import rw.easybook.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findAllByOrderByCreatedAtDesc();

    List<Booking> findByUserIdOrderByTravelDateAscDepartureTimeAsc(Long userId);

    long countByRouteId(Long routeId);

    long countByUserId(Long userId);

    @Query("select coalesce(sum(b.total), 0) from Booking b")
    long totalRevenue();
}
