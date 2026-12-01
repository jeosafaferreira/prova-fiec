package br.com.fiec.central.status;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class StatusRepository {
    private final JdbcTemplate jdbc;

    @Autowired
    public StatusRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<StatusDto> listar() {
        return jdbc.query(
            "SELECT id, descricao FROM status ORDER BY id",
            (rs, numero) -> new StatusDto(rs.getLong("id"), rs.getString("descricao"))
        );
    }

    public boolean existe(Long id) {
        return Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM status WHERE id = ?)", Boolean.class, id));
    }
}