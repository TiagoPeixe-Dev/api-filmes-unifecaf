// CONTROLLER — recebe a requisição, valida a entrada, chama o Model
// e devolve a resposta (a "View" da API: JSON) com o status HTTP correto.
// É a única camada que conhece req/res.

const FilmeModel = require('../models/filme.model');

// Maior valor de uma coluna INT do MySQL. Um id acima disso não pode existir
// e nem deve chegar ao banco.
const ID_MAXIMO = 2147483647;

// Limite do termo de busca: evita consultas com textos enormes.
const TAMANHO_MAXIMO_TERMO = 100;

/**
 * GET /v1/controle-filmes/filme
 * 200 — lista de filmes (array, que pode estar vazio)
 */
async function listar(req, res) {
  const filmes = await FilmeModel.listarTodos();

  return res.status(200).json({
    quantidade: filmes.length,
    filmes,
  });
}

/**
 * GET /v1/controle-filmes/filme/:id
 * 200 — filme encontrado
 * 400 — id que não é número inteiro positivo
 * 404 — nenhum filme com esse id
 */
async function buscarPorId(req, res) {
  const { id } = req.params;

  // Só dígitos (recusa "abc", "-1", "1.5", "1e3") e dentro do limite do INT.
  const idValido = /^\d+$/.test(id) && Number(id) >= 1 && Number(id) <= ID_MAXIMO;

  if (!idValido) {
    return res.status(400).json({
      erro: 'Id inválido',
      detalhe: 'O id deve ser um número inteiro positivo. Exemplo: /v1/controle-filmes/filme/1',
    });
  }

  const filme = await FilmeModel.buscarPorId(Number(id));

  if (!filme) {
    return res.status(404).json({
      erro: 'Filme não encontrado',
      detalhe: `Não existe filme com o id ${id}.`,
    });
  }

  return res.status(200).json(filme);
}

/**
 * GET /v1/controle-filmes/filtro/filme?nome=xxx
 * 200 — filmes com o termo no nome ou na sinopse (lista vazia se nenhum)
 * 400 — parâmetro "nome" ausente, vazio, repetido ou longo demais
 */
async function filtrarPorNome(req, res) {
  const { nome } = req.query;

  // ?nome=a&nome=b chega como array: só aceitamos um termo.
  if (Array.isArray(nome)) {
    return res.status(400).json({
      erro: 'Parâmetro repetido',
      detalhe: 'Envie o parâmetro "nome" uma única vez.',
    });
  }

  if (typeof nome !== 'string' || nome.trim().length === 0) {
    return res.status(400).json({
      erro: 'Parâmetro obrigatório',
      detalhe: 'Informe um termo de busca no parâmetro "nome". Exemplo: /v1/controle-filmes/filtro/filme?nome=matrix',
    });
  }

  const termo = nome.trim();

  if (termo.length > TAMANHO_MAXIMO_TERMO) {
    return res.status(400).json({
      erro: 'Termo muito longo',
      detalhe: `O termo de busca pode ter no máximo ${TAMANHO_MAXIMO_TERMO} caracteres.`,
    });
  }

  const filmes = await FilmeModel.buscarPorNomeOuSinopse(termo);

  return res.status(200).json({
    termo,
    quantidade: filmes.length,
    filmes,
  });
}

module.exports = { listar, buscarPorId, filtrarPorNome };
