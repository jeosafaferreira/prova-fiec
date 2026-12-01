package br.com.fiec.central.prioridade;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PrioridadeController {
    private final PrioridadeRepository repository;

    @Autowired
    public PrioridadeController(PrioridadeRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/api/priorities")
    public List<PrioridadeDto> listar() {
        return repository.listar();
    }
}

