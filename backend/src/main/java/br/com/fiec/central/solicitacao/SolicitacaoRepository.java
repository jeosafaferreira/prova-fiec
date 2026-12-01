package br.com.fiec.central.solicitacao;

import org.springframework.beans.factory.annotation.Autowired;

import br.com.fiec.central.prioridade.PrioridadeDto;
import br.com.fiec.central.status.StatusDto;
import br.com.fiec.central.situacao.SituacaoDto;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SolicitacaoRepository {
    private final JdbcTemplate jdbc;
    private static final String CONSULTA_BASE = """
        SELECT s.id,
               s.titulo,
               s.descricao,
               p.id AS solicitante_id,
               p.nome,
               p.telefone,
               s.prioridade,
               pr.descricao AS prioridade_descricao,
               s.status,
               st.descricao AS status_descricao,
               s.situacao,
               si.descricao AS situacao_descricao,
               s.criado_em,
               s.atualizado_em
        FROM solicitacao s
        JOIN solicitante p ON p.id = s.solicitante
        JOIN prioridade pr ON pr.id = s.prioridade
        JOIN status st ON st.id = s.status
        JOIN situacao si ON si.id = s.situacao
        """;


    @Autowired
    public SolicitacaoRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    public List<SolicitacaoDto.Resposta> listar() {
        return jdbc.query(CONSULTA_BASE + " ORDER BY s.id", this::mapear);
    }

    public Optional<SolicitacaoDto.Resposta> buscar(Long id) {
        return jdbc.query(CONSULTA_BASE + " WHERE s.id = ?", this::mapear, id).stream().findFirst();
    }

    public List<SolicitacaoDto.Resposta> listarPorSolicitante(Long solicitanteId) {
        return jdbc.query(CONSULTA_BASE + " WHERE p.id = ? ORDER BY s.id", this::mapear, solicitanteId);
    }

    public int alterarPrioridade(Long id, Long prioridade) {
        return jdbc.update("UPDATE solicitacao SET prioridade = ?, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?", prioridade, id);
    }

    public int alterarStatus(Long id, Long status) {
        return jdbc.update("UPDATE solicitacao SET status = ?, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?", status, id);
    }
    public boolean existe(Long id) {
        return Boolean.TRUE.equals(jdbc.queryForObject("SELECT EXISTS (SELECT 1 FROM solicitacao WHERE id = ?)", Boolean.class, id));
    }

    public Long criar(SolicitacaoDto.Dados dados) {
        return jdbc.queryForObject("""
            INSERT INTO solicitacao (titulo, descricao, solicitante, prioridade, status, situacao)
            VALUES (?, ?, ?, ?, ?, ?)
            RETURNING id
            """, Long.class, dados.titulo(), dados.descricao(), dados.solicitante(),
            dados.prioridade(), dados.status(), dados.situacao());
    }

    public void atualizar(Long id, SolicitacaoDto.Dados dados) {
        jdbc.update("""
            UPDATE solicitacao
            SET titulo = ?,
                descricao = ?,
                solicitante = ?,
                prioridade = ?,
                status = ?,
                situacao = ?,
                atualizado_em = CURRENT_TIMESTAMP
            WHERE id = ?
            """, dados.titulo(), dados.descricao(), dados.solicitante(), dados.prioridade(), dados.status(), dados.situacao(), id);
    }

    public void excluir(Long id) { jdbc.update("DELETE FROM solicitacao WHERE id = ?", id); }

    private SolicitacaoDto.Resposta mapear(ResultSet rs, int numero) throws SQLException {
        return new SolicitacaoDto.Resposta(
            rs.getLong("id"),
            rs.getString("titulo"),
            rs.getString("descricao"),
            rs.getLong("solicitante_id"),
            new SolicitacaoDto.Solicitante(
                rs.getString("nome"),
                rs.getString("telefone")
            ),
            new PrioridadeDto(
                rs.getLong("prioridade"),
                rs.getString("prioridade_descricao")
            ),
            new StatusDto(
                rs.getLong("status"),
                rs.getString("status_descricao")
            ),
            new SituacaoDto(
                rs.getLong("situacao"),
                rs.getString("situacao_descricao")
            ),
            rs.getObject("criado_em", OffsetDateTime.class),
            rs.getObject("atualizado_em", OffsetDateTime.class)
        );
    }
}


