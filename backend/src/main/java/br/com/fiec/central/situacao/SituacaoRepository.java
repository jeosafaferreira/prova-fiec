package br.com.fiec.central.situacao;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SituacaoRepository {
    private final JdbcTemplate jdbc;

    @Autowired
    public SituacaoRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<SituacaoDto> listar() {
        return jdbc.query(
            "SELECT id, descricao FROM situacao ORDER BY id",
            (rs, numero) -> new SituacaoDto(rs.getLong("id"), rs.getString("descricao"))
        );
    }

    public boolean existe(Long id) {
        return Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM situacao WHERE id = ?)", Boolean.class, id));
    }
}

