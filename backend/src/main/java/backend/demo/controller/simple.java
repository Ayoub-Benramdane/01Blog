package backend.demo.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import backend.demo.serves.Print;

@RestController
public class simple {
    private final Print print;

    public simple(Print print) {
        this.print = print;
    }

    @GetMapping("/")
    public String home() {
        print.print();
        return "welcome";
    }
}
