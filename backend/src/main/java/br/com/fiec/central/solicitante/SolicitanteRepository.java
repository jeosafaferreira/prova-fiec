package br.com.fiec.central.solicitante;

import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SolicitanteRepository {
    private final JdbcTemplate jdbc;

    @Autowired
    public SolicitanteRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<SolicitanteDto.Resposta> listar() {
        return jdbc.query(
            "SELECT id, nome, telefone FROM solicitante ORDER BY id",
            (rs, numero) -> new SolicitanteDto.Resposta(rs.getLong("id"), rs.getString("nome"), rs.getString("telefone"))
        );
    }

    public Optional<SolicitanteDto.Resposta> buscar(Long id) {
        return jdbc.query(
            "SELECT id, nome, telefone FROM solicitante WHERE id = ?",
            (rs, numero) -> new SolicitanteDto.Resposta(rs.getLong("id"), rs.getString("nome"), rs.getString("telefone")), id
        )
        .stream()
        .findFirst();
    }

    public List<SolicitanteDto.Resposta> buscarPorNome(String nome) {
        return jdbc.query("""
            SELECT id,
                   nome,
                   telefone
            FROM solicitante
            WHERE POSITION(LOWER(translate(?, 'áàâãäéèêëíìîïóòôõöúùûüçÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ', 'aaaaaeeeeiiiiooooouuuucAAAAAEEEEIIIIOOOOOUUUUC'))
                         IN LOWER(translate(nome, 'áàâãäéèêëíìîïóòôõöúùûüçÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ', 'aaaaaeeeeiiiiooooouuuucAAAAAEEEEIIIIOOOOOUUUUC'))) > 0
            ORDER BY nome, id
            LIMIT 21
            """, (rs, numero) -> new SolicitanteDto.Resposta(rs.getLong("id"), rs.getString("nome"), rs.getString("telefone")), nome);
    }
    public boolean existe(Long id) {
        return Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM solicitante WHERE id = ?)", Boolean.class, id));
    }

    public Long criar(SolicitanteDto.Dados dados) {
        return jdbc.queryForObject("INSERT INTO solicitante (nome, telefone) VALUES (?, ?) RETURNING id", Long.class, dados.nome(), dados.telefone());
    }

    public int atualizar(Long id, SolicitanteDto.Dados dados) {
        return jdbc.update("UPDATE solicitante SET nome = ?, telefone = ? WHERE id = ?", dados.nome(), dados.telefone(), id);
    }

    public int excluir(Long id) {
        return jdbc.update("DELETE FROM solicitante WHERE id = ?", id);
    }
}
