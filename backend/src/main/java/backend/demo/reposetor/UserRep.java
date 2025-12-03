package backend.demo.reposetor;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import backend.demo.model.User;

@Repository
public interface UserRep extends JpaRepository<User, Long> {
    
}
