package br.com.fiec.central.status;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StatusController {
    private final StatusRepository repository;

    @Autowired
    public StatusController(StatusRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/api/statuses")
    public List<StatusDto> listar() {
        return repository.listar();
    }
}

