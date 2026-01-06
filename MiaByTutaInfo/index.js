const { create, Client } = require('venom-bot');

// Objeto para armazenar o estado de cada conversa
const sessions = {};

const footer = "\n\nPara atendimento de urgência favor entrar em contato via chamada de voz - Para Loja Virtual, Peças, Acessórios, Equipamentos e outros assuntos confira nosso site em: http://www.tutainfo.com.br e nosso instagram @tuta.info";

create({ session: 'tuta-info-bot' })
  .then((client) => start(client))
  .catch((erro) => console.log(erro));

function start(client) {
  client.onMessage(async (message) => {
    const from = message.from;
    const text = message.body;

    // Inicializa sessão se não existir
    if (!sessions[from]) {
      sessions[from] = { step: 'welcome' };
      await client.sendText(from, `Olá tudo bem? Eu sou a Mia, assistente virtual da Tutá Info, feita pelo time de Dev’s aqui da Tutá Info, estou aqui para agilizar seu atendimento! Para começar me informe seu nome ou o nome da sua empresa...${footer}`);
      return;
    }

    const session = sessions[from];

    switch (session.step) {
      case 'welcome':
        session.name = text;
        session.step = 'main_menu';
        await client.sendText(from, `Seja muito bem vindo(a) a Tutá Info ${session.name}, agora me fala sobre qual assunto você deseja tratar conosco (escolha uma das opções):\n\n1 – Montagem / Configuração de um Novo Computador\n2 – Manutenção Consertos e Reparos de Computador / Notebook / Tablet\n3 – Câmeras de segurança (CFTV)\n4 – Desenvolvimento de Softwares e Aplicações${footer}`);
        break;

      case 'main_menu':
        if (text === '1') {
          session.step = 'opt_1_utilizacao';
          await client.sendText(from, `Beleza! Me fala agora qual será a principal utilização da sua nova máquina – escolha uma das opções:\n\n1 – Dia a dia – aplicações de escritório e navegação na internet, trabalho, estudo\n2 – Games e Jogos\n3 – Desenvolvimento de softwares\n4 – Servidor de Rede\n5 – Edição de Video / Edição de Musica / Edição de Fotos / Mixagem / Masterização / Renderização${footer}`);
        } else if (text === '2') {
          session.step = 'opt_2_equipamento';
          await client.sendText(from, `Você precisa deste serviço para:\n1 – Computador Desktop\n2 – Computador ALL-IN-ONE\n3 – Notebook\n4 – Tablet${footer}`);
        } else if (text === '3') {
          session.step = 'opt_3_cameras';
          await client.sendText(from, `Você precisa de:\n\n1 – Manutenção de um sistema de câmeras já existente\n2 – Instalação de um sistema de câmeras novo\n3 – Outros assuntos${footer}`);
        } else if (text === '4') {
          session.step = 'opt_4_dev';
          await client.sendText(from, `Voce precisa desenvolver um programa software ou aplicação para uso pessoal ou profissional? Digite abaixo a sua necessidade em detalhes para que possamos melhor atende-lo:${footer}`);
        } else {
          await client.sendText(from, `Opção invalida escolha novamente a opção desejada....${footer}`);
        }
        break;

      // Fluxo Opção 1
      case 'opt_1_utilizacao':
        if (['1', '2', '3', '4', '5'].includes(text)) {
          await finish(client, from, session, "Montagem de PC");
        } else {
          await client.sendText(from, `Opção invalida escolha novamente a opção desejada....${footer}`);
        }
        break;

      // Fluxo Opção 2
      case 'opt_2_equipamento':
        if (['1', '2', '3', '4'].includes(text)) {
          session.step = 'opt_2_marca';
          await client.sendText(from, `Maravilha – digite então a marca e o modelo do seu equipamento:${footer}`);
        } else {
          await client.sendText(from, `Opção invalida escolha novamente a opção desejada....${footer}`);
        }
        break;
      
      case 'opt_2_marca':
        await finish(client, from, session, "Manutenção");
        break;

      // Fluxo Opção 3
      case 'opt_3_cameras':
        if (['1', '2', '3'].includes(text)) {
          await finish(client, from, session, "CFTV");
        } else {
          await client.sendText(from, `Opção invalida escolha novamente a opção desejada....${footer}`);
        }
        break;

      // Fluxo Opção 4
      case 'opt_4_dev':
        await finish(client, from, session, "Desenvolvimento");
        break;
    }
  });
}

async function finish(client, from, session, tipoLead) {
  await client.sendText(from, `Entendido, estou passando seu atendimento para nossa equipe de especialistas para dar continuidade em sua demanda, nossos especialistas irão responder o mais breve possível!${footer}`);
  
  // Log para o seu relatório (pode ser salvo em um banco de dados)
  console.log(`[RELATÓRIO] Lead: ${session.name} | Tipo: ${tipoLead} | Contato: ${from}`);
  
  // Reset da sessão após finalizar
  delete sessions[from];
}