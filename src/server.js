// SERVER — carrega o .env, testa o banco e coloca a API no ar.

require('dotenv').config();

const app = require('./app');
const { prisma, testarConexao } = require('./config/database');

const PORTA = Number(process.env.PORT) || 3000;

async function iniciar() {
  try {
    await testarConexao();
    console.log('Banco de dados conectado (MySQL via Prisma).');
  } catch (erro) {
    // A API sobe mesmo assim: as rotas respondem 503 em JSON, o que deixa
    // claro qual é o problema em vez de um "connection refused".
    const motivo = erro.message
      .split('\n')
      .map((linha) => linha.trim())
      .filter((linha) => linha && !linha.startsWith('Invalid'))
      .join(' ');
    console.error('Falha ao conectar no banco de dados:', motivo);
    console.error('Confira o DATABASE_URL no arquivo .env e se o script sql/script-banco-filmes.sql foi executado.');
  }

  const servidor = app.listen(PORTA, () => {
    console.log(`API UniFECAF Flix rodando em http://localhost:${PORTA}`);
    console.log(`Teste: http://localhost:${PORTA}/v1/controle-filmes/filme`);
  });

  // Ctrl+C: fecha o servidor e as conexões com o banco antes de sair.
  process.on('SIGINT', async () => {
    servidor.close();
    await prisma.$disconnect();
    process.exit(0);
  });
}

iniciar();
