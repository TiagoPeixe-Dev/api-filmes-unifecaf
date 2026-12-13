// ROUTES — só liga método HTTP + URL à função do controller.
// Nenhuma regra de negócio aqui.

const express = require('express');
const FilmeController = require('../controllers/filme.controller');
const metodoNaoPermitido = require('../middlewares/metodo-nao-permitido');

const router = express.Router();

// O Express 4 não captura sozinho erros lançados por funções async.
// Este envoltório encaminha qualquer erro para o tratador central (next).
const asyncHandler = (funcao) => (req, res, next) =>
  Promise.resolve(funcao(req, res, next)).catch(next);

// Lista todos os filmes
router.route('/filme')
  .get(asyncHandler(FilmeController.listar))
  .all(metodoNaoPermitido(['GET']));

// Filtra por nome ou sinopse
router.route('/filtro/filme')
  .get(asyncHandler(FilmeController.filtrarPorNome))
  .all(metodoNaoPermitido(['GET']));

// Busca um filme pelo id
router.route('/filme/:id')
  .get(asyncHandler(FilmeController.buscarPorId))
  .all(metodoNaoPermitido(['GET']));

module.exports = router;
