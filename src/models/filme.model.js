// MODEL — única camada que fala com o banco de dados (via Prisma).
// Não conhece req, res, HTTP nem status code: recebe dados e devolve dados.

const { prisma } = require('../config/database');

// Campos devolvidos pela API. Listar os campos (em vez de trazer tudo)
// mantém o contrato da API estável mesmo se a tabela ganhar colunas novas.
// "criado_em" é controle interno do banco e não faz parte da resposta.
const CAMPOS = {
  id: true,
  nome: true,
  sinopse: true,
  genero: true,
  diretor: true,
  ano_lancamento: true,
  duracao_minutos: true,
  nota: true,
};

// No LIKE, "%" e "_" são curingas. O Prisma não os escapa no "contains",
// então ?nome=% traria o acervo inteiro. Aqui eles viram texto comum.
function escaparCuringas(texto) {
  return texto.replace(/[\\%_]/g, (caractere) => `\\${caractere}`);
}

// O Prisma devolve colunas DECIMAL como objeto Decimal, que no JSON vira
// texto ("8.7"). Aqui a nota é convertida para número (8.7).
function formatar(filme) {
  return { ...filme, nota: Number(filme.nota) };
}

/**
 * Lista todos os filmes, em ordem alfabética.
 * @returns {Promise<Array<Object>>}
 */
async function listarTodos() {
  const filmes = await prisma.filme.findMany({
    select: CAMPOS,
    orderBy: { nome: 'asc' },
  });
  return filmes.map(formatar);
}

/**
 * Busca um filme pelo id.
 * @param {number} id
 * @returns {Promise<Object|null>} o filme, ou null se não existir
 */
async function buscarPorId(id) {
  const filme = await prisma.filme.findUnique({
    where: { id },
    select: CAMPOS,
  });
  return filme ? formatar(filme) : null;
}

/**
 * Filtra os filmes que tenham o termo no nome OU na sinopse.
 * "contains" gera um LIKE '%termo%' com o valor enviado em separado do SQL
 * (sem risco de SQL injection); "%" e "_" digitados são escapados antes. A collation utf8mb4_unicode_ci do banco faz
 * a busca ignorar maiúsculas/minúsculas e acentos ("acao" encontra "Ação").
 * @param {string} termo texto já validado pelo controller
 * @returns {Promise<Array<Object>>}
 */
async function buscarPorNomeOuSinopse(termo) {
  const texto = escaparCuringas(termo);

  const filmes = await prisma.filme.findMany({
    select: CAMPOS,
    where: {
      OR: [
        { nome: { contains: texto } },
        { sinopse: { contains: texto } },
      ],
    },
    orderBy: { nome: 'asc' },
  });
  return filmes.map(formatar);
}

module.exports = { listarTodos, buscarPorId, buscarPorNomeOuSinopse };
