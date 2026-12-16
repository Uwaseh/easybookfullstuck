package rw.easybook.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import rw.easybook.entity.Route;

public interface RouteRepository extends JpaRepository<Route, Long> {

    List<Route> findAllByOrderByOriginAscDestinationAsc();

    /** Search used by the Home page: matches the start or end town. */
    List<Route> findByOriginContainingIgnoreCaseOrDestinationContainingIgnoreCaseOrderByOriginAsc(String origin, String destination);

    boolean existsByOriginIgnoreCaseAndDestinationIgnoreCase(String origin, String destination);

    boolean existsByOriginIgnoreCaseAndDestinationIgnoreCaseAndIdNot(String origin, String destination, Long id);
}
