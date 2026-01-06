const { create } = require('venom-bot');

// Objeto para armazenar o estado de cada conversa (Memória do Bot)
const sessions = {};

// Rodapé padrão obrigatório em todas as mensagens
const footer = "\n\n⚠️ *Para atendimento de urgência favor entrar em contato via chamada de voz*\n🌐 *Loja Virtual/Peças:* http://www.tutainfo.com.br\n📸 *Instagram:* @tuta.info";

create({
    session: 'tuta-info-bot',
    multidevice: true,
    // Configurações cruciais para rodar no Render/Docker sem travar
    browserArgs: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu'
    ]
})
.then((client) => start(client))
.catch((erro) => console.log(erro));

function start(client) {
  client.onMessage(async (message) => {
    // Ignora mensagens de grupos
    if (message.isGroupMsg) return;

    const from = message.from;
    const text = message.body;

    // INÍCIO: Se não houver sessão ativa, envia a saudação inicial (Mia)
    if (!sessions[from]) {
      sessions[from] = { step: 'welcome' };
      await client.sendText(from, `Olá tudo bem? Eu sou a Mia, assistente virtual da Tutá Info, feita pelo time de Dev’s aqui da Tutá Info, estou aqui para agilizar seu atendimento! Para começar me informe seu nome ou o nome da sua empresa...${footer}`);
      return;
    }

    const session = sessions[from];

    switch (session.step) {
      // Passo 1: Receber o nome e mostrar o menu principal
      case 'welcome':
        session.name = text;
        session.step = 'main_menu';
        await client.sendText(from, `Seja muito bem vindo(a) a Tutá Info *${session.name}*, agora me fala sobre qual assunto você deseja tratar conosco (escolha uma das opções):\n\n1️⃣ – Montagem / Configuração de um Novo Computador\n2️⃣ – Manutenção Consertos e Reparos de Computador / Notebook / Tablet\n3️⃣ – Câmeras de segurança (CFTV)\n4️⃣ – Desenvolvimento de Softwares e Aplicações${footer}`);
        break;

      // Passo 2: Filtrar a escolha do menu principal
      case 'main_menu':
        if (text === '1') {
          session.step = 'opt_1_utilizacao';
          await client.sendText(from, `Beleza! Me fala agora qual será a principal utilização da sua nova máquina – escolha uma das opções:\n\n1 – Dia a dia – aplicações de escritório e navegação na internet, trabalho, estudo\n2 – Games e Jogos\n3 – Desenvolvimento de softwares\n4 – Servidor de Rede\n5 – Edição de Video / Edição de Musica / Edição de Fotos / Mixagem / Masterização / Renderização${footer}`);
        } else if (text === '2') {
          session.step = 'opt_2_equipamento';
          await client.sendText(from, `Você precisa deste serviço para:\n\n1 – Computador Desktop\n2 – Computador ALL-IN-ONE\n3 – Notebook\n4 – Tablet${footer}`);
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

      // SUB-FLUXO OPÇÃO 1 (Montagem)
      case 'opt_1_utilizacao':
        if (['1', '2', '3', '4', '5'].includes(text)) {
          await finish(client, from, session, "Montagem de PC");
        } else {
          await client.sendText(from, `Opção invalida escolha novamente a opção desejada....${footer}`);
        }
        break;

      // SUB-FLUXO OPÇÃO 2 (Manutenção)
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

      // SUB-FLUXO OPÇÃO 3 (Câmeras)
      case 'opt_3_cameras':
        if (['1', '2', '3'].includes(text)) {
          await finish(client, from, session, "CFTV");
        } else {
          await client.sendText(from, `Opção invalida escolha novamente a opção desejada....${footer}`);
        }
        break;

      // SUB-FLUXO OPÇÃO 4 (Desenvolvimento)
      case 'opt_4_dev':
        // Aqui ele já digitou os detalhes, então finalizamos
        await finish(client, from, session, "Desenvolvimento de Software");
        break;
    }
  });
}

// Função para finalizar o atendimento e gerar o log/relatório
async function finish(client, from, session, tipoServico) {
  await client.sendText(from, `Entendido, estou passando seu atendimento para nossa equipe de especialistas para dar continuidade em sua demanda, nossos especialistas irão responder o mais breve possível!${footer}`);
  
  // LOG PARA RELATÓRIO: Isso aparecerá nos logs do Render e você pode copiar para o seu relatório mensal
  const dataAtual = new Date().toLocaleString('pt-BR');
  console.log(`
  ==========================================
  RELATÓRIO DE LEAD - ${dataAtual}
  CLIENTE: ${session.name}
  CONTATO: ${from.replace('@c.us', '')}
  TIPO DE SERVIÇO: ${tipoServico}
  STATUS: Encaminhado para Especialista
  ==========================================
  `);
  
  // Limpa a sessão para que o cliente possa iniciar um novo atendimento no futuro
  delete sessions[from];
}