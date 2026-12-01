WITH novo_solicitante AS (
    INSERT INTO solicitante (nome, telefone)
    VALUES ('Ana Silva', '85999990001')
    RETURNING id
)
INSERT INTO solicitacao (titulo, descricao, solicitante, prioridade, status, situacao)
SELECT 'Computador não liga',
       'O computador não inicia após ser ligado.',
       id,
       3,
       1,
       1
FROM novo_solicitante;

WITH novo_solicitante AS (
    INSERT INTO solicitante (nome, telefone)
    VALUES ('Carlos Souza', '85999990002')
    RETURNING id
)
INSERT INTO solicitacao (titulo, descricao, solicitante, prioridade, status, situacao)
SELECT 'Impressora sem conexão',
       'A impressora não aparece na rede.',
       id,
       2,
       2,
       1
FROM novo_solicitante;

WITH novo_solicitante AS (
    INSERT INTO solicitante (nome, telefone)
    VALUES ('Mariana Oliveira', '85999990003')
    RETURNING id
)
INSERT INTO solicitacao (titulo, descricao, solicitante, prioridade, status, situacao)
SELECT 'Instalação de software',
       'Instalação de aplicativo solicitada e concluída.',
       id,
       1,
       3,
       1
FROM novo_solicitante;
