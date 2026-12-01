package br.com.fiec.central.prioridade;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PrioridadeRepository {
    private final JdbcTemplate jdbc;

    @Autowired
    public PrioridadeRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<PrioridadeDto> listar() {
        return jdbc.query("""
                SELECT id,
                       descricao
                FROM prioridade
                ORDER BY id
            """,
            (rs, numero) -> new PrioridadeDto(rs.getLong("id"), rs.getString("descricao"))
        );
    }

    public boolean existe(Long id) {
        return Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM prioridade WHERE id = ?)", Boolean.class, id));
    }
}

