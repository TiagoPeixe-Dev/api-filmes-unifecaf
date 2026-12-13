-- ============================================================
--  UniFECAF Flix — script do banco de dados (MySQL 8.0)
--
--  Cria o banco, a tabela de filmes e insere o acervo inicial.
--  Pode ser executado mais de uma vez: a tabela é recriada do zero.
--
--  Como executar:
--    MySQL Workbench: File > Open SQL Script > este arquivo > Execute (raio)
--    Terminal:        mysql -u root -p < sql/script-banco-filmes.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS db_unifecaf_flix
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_unifecaf_flix;

DROP TABLE IF EXISTS tbl_filme;

CREATE TABLE tbl_filme (
  id              INT           NOT NULL AUTO_INCREMENT,
  nome            VARCHAR(150)  NOT NULL,
  sinopse         TEXT          NOT NULL,
  genero          VARCHAR(60)   NOT NULL,
  diretor         VARCHAR(120)  NOT NULL,
  ano_lancamento  SMALLINT      NOT NULL,
  duracao_minutos SMALLINT      NOT NULL,
  nota            DECIMAL(3,1)  NOT NULL DEFAULT 0.0,
  criado_em       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_filme_nome (nome)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

-- ------------------------------------------------------------
--  Acervo inicial (16 filmes de gêneros e décadas diferentes,
--  para que o filtro por nome e por sinopse tenha resultados variados)
-- ------------------------------------------------------------

INSERT INTO tbl_filme (nome, sinopse, genero, diretor, ano_lancamento, duracao_minutos, nota) VALUES
('Matrix',
 'Um programador descobre que a realidade em que vive é uma simulação criada por máquinas e se junta a um grupo de rebeldes para libertar a humanidade.',
 'Ficção científica', 'Lana Wachowski e Lilly Wachowski', 1999, 136, 8.7),

('Cidade de Deus',
 'Dois jovens crescem na mesma favela do Rio de Janeiro e tomam caminhos opostos: um vira fotógrafo, o outro entra para o crime organizado.',
 'Drama', 'Fernando Meirelles', 2002, 130, 8.6),

('O Auto da Compadecida',
 'Dois amigos sem sorte no sertão nordestino inventam histórias para sobreviver e acabam diante de um julgamento no céu.',
 'Comédia', 'Guel Arraes', 2000, 104, 8.5),

('Interestelar',
 'Um ex-piloto da NASA atravessa um buraco de minhoca em busca de um novo planeta habitável para salvar a população da Terra.',
 'Ficção científica', 'Christopher Nolan', 2014, 169, 8.7),

('Parasita',
 'Uma família pobre se infiltra, aos poucos, na rotina de uma família rica de Seul, até que a convivência revela um segredo.',
 'Suspense', 'Bong Joon-ho', 2019, 132, 8.5),

('Tropa de Elite',
 'O capitão do BOPE tenta formar um substituto enquanto enfrenta o tráfico e a corrupção nas vésperas de uma visita do Papa ao Rio.',
 'Ação', 'José Padilha', 2007, 115, 8.0),

('Bacurau',
 'Os moradores de um povoado do sertão percebem que a cidade desapareceu do mapa e passam a se defender de visitantes armados.',
 'Suspense', 'Kleber Mendonça Filho e Juliano Dornelles', 2019, 131, 7.3),

('Divertida Mente',
 'As emoções de uma menina de onze anos tentam se adaptar à mudança de cidade e de escola, cada uma com o seu papel na memória dela.',
 'Animação', 'Pete Docter', 2015, 95, 8.1),

('Toy Story',
 'Um boneco caubói vê sua posição de brinquedo favorito ameaçada pela chegada de um astronauta moderno, e os dois precisam se entender.',
 'Animação', 'John Lasseter', 1995, 81, 8.3),

('O Senhor dos Anéis: A Sociedade do Anel',
 'Um hobbit herda um anel mágico e parte em uma jornada perigosa com um grupo de companheiros para destruí-lo.',
 'Fantasia', 'Peter Jackson', 2001, 178, 8.9),

('Clube da Luta',
 'Um funcionário insone cria, com um vendedor de sabonetes, um clube clandestino que cresce muito além do que os dois imaginavam.',
 'Drama', 'David Fincher', 1999, 139, 8.8),

('Central do Brasil',
 'Uma ex-professora que escreve cartas para analfabetos na estação de trem se une a um menino em busca do pai no interior do Nordeste.',
 'Drama', 'Walter Salles', 1998, 113, 8.0),

('Mad Max: Estrada da Fúria',
 'Em um deserto pós-apocalíptico, uma guerreira foge com as esposas de um tirano e recebe a ajuda de um sobrevivente solitário.',
 'Ação', 'George Miller', 2015, 120, 8.1),

('A Vida é Bela',
 'Um pai faz de tudo para proteger o filho pequeno do horror de um campo de concentração, transformando a tragédia em um jogo.',
 'Drama', 'Roberto Benigni', 1997, 116, 8.6),

('Whiplash: Em Busca da Perfeição',
 'Um jovem baterista de jazz entra para a banda de um maestro exigente e descobre o custo real da busca pela excelência.',
 'Drama', 'Damien Chazelle', 2014, 107, 8.5),

('Velozes e Furiosos',
 'Um policial se infiltra em uma equipe de corridas de rua para investigar roubos de carga e acaba criando laços com o líder do grupo.',
 'Ação', 'Rob Cohen', 2001, 106, 6.8);

-- Conferência
SELECT COUNT(*) AS total_filmes FROM tbl_filme;
