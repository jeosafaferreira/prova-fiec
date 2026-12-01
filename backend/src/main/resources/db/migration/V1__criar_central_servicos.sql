CREATE SEQUENCE solicitante_id_seq;
CREATE SEQUENCE solicitacao_id_seq;

CREATE TABLE solicitante (
    id BIGINT NOT NULL DEFAULT nextval('solicitante_id_seq'),
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(30) NOT NULL,
    CONSTRAINT pk_solicitante PRIMARY KEY (id)
);

CREATE TABLE status (
    id BIGINT NOT NULL,
    descricao VARCHAR(30) NOT NULL,
    CONSTRAINT pk_status PRIMARY KEY (id),
    CONSTRAINT uk_status_descricao UNIQUE (descricao)
);

CREATE TABLE prioridade (
    id BIGINT NOT NULL,
    descricao VARCHAR(30) NOT NULL,
    CONSTRAINT pk_prioridade PRIMARY KEY (id),
    CONSTRAINT uk_prioridade_descricao UNIQUE (descricao)
);

CREATE TABLE situacao (
    id BIGINT NOT NULL,
    descricao VARCHAR(30) NOT NULL,
    CONSTRAINT pk_situacao PRIMARY KEY (id),
    CONSTRAINT uk_situacao_descricao UNIQUE (descricao)
);

CREATE TABLE solicitacao (
    id BIGINT NOT NULL DEFAULT nextval('solicitacao_id_seq'),
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    solicitante BIGINT NOT NULL,
    prioridade BIGINT NOT NULL,
    status BIGINT NOT NULL,
    situacao BIGINT NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_solicitacao PRIMARY KEY (id),
    CONSTRAINT fk_solicitacao_solicitante FOREIGN KEY (solicitante) REFERENCES solicitante(id),
    CONSTRAINT fk_solicitacao_prioridade FOREIGN KEY (prioridade) REFERENCES prioridade(id),
    CONSTRAINT fk_solicitacao_status FOREIGN KEY (status) REFERENCES status(id),
    CONSTRAINT fk_solicitacao_situacao FOREIGN KEY (situacao) REFERENCES situacao(id)
);

INSERT INTO status (id, descricao) VALUES (1, 'Aberta'), (2, 'Em andamento'), (3, 'Concluída'), (4, 'Cancelada');
INSERT INTO prioridade (id, descricao) VALUES (1, 'Baixa'), (2, 'Média'), (3, 'Alta'), (4, 'Urgente');
INSERT INTO situacao (id, descricao) VALUES (1, 'Ativa'), (2, 'Inativa');
