// Tratador central de erros.
// Toda exceção não tratada nas rotas cai aqui: o cliente recebe uma resposta
// JSON padronizada e o detalhe técnico fica só no terminal do servidor
// (a API nunca devolve stack trace, que revelaria detalhes internos).

const { Prisma } = require('@prisma/client');

// Códigos do Prisma que indicam problema no banco, e não na requisição:
// P1000 usuário/senha errados · P1001 servidor fora do ar
// P1003 banco não existe     · P2021 tabela não existe (script não executado)
const CODIGOS_BANCO_INDISPONIVEL = ['P1000', 'P1001', 'P1002', 'P1003', 'P2021'];

function bancoIndisponivel(erro) {
  return (
    erro instanceof Prisma.PrismaClientInitializationError ||
    CODIGOS_BANCO_INDISPONIVEL.includes(erro.errorCode) ||
    CODIGOS_BANCO_INDISPONIVEL.includes(erro.code)
  );
}

// O "next" não é usado, mas precisa estar na assinatura: o Express só
// reconhece um tratador de erros pelos seus 4 parâmetros.
function tratarErros(erro, req, res, next) {
  console.error(`[erro] ${req.method} ${req.originalUrl}:`, erro.message);

  // Corpo da requisição com JSON malformado (express.json)
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({
      erro: 'JSON inválido',
      detalhe: 'O corpo da requisição não é um JSON válido.',
    });
  }

  if (bancoIndisponivel(erro)) {
    return res.status(503).json({
      erro: 'Banco de dados indisponível',
      detalhe: 'Não foi possível acessar o banco de dados. Tente novamente em instantes.',
    });
  }

  return res.status(500).json({
    erro: 'Erro interno do servidor',
    detalhe: 'Não foi possível concluir a requisição.',
  });
}

module.exports = tratarErros;
