package backend.demo.serves;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import backend.demo.model.User;
import backend.demo.reposetor.UserRep;

@Service
public class Runtim implements CommandLineRunner {

    private final UserRep userRep;

    public Runtim(UserRep userRep) {
        this.userRep = userRep;
    }

    @Override
    public void run(String... args) throws Exception {
        System.err.println("run here");
        User use = new User();

        use.setFirstname("ayoub");
        use.setLastname("abenRamdan");

        userRep.save(use);

    }
}
