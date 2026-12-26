// NEXUSWAVE-STUDIO - help of each section of the console (pt).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import type { HelpText } from "./types";

const help: HelpText = {
  panel: "Ajuda desta secção",
  search: "Procurar na ajuda",
  none: "Nenhum tema de ajuda contém todas essas palavras.",
  start: "Utilização da consola",
  topics: {
    start: [
      "O Studio é a consola web de um servidor NEXUSWAVE: mostra o que o servidor sabe e envia-lhe as suas ordens. Nunca liga a RF: não tem qualquer ordem para arrancar um transmissor.",
      "No topo, «{t.language}» e «{theme.theme}» mudam o idioma e as cores. Este navegador memoriza ambos.",
      "Se o servidor perguntar quem está a ler, inicie sessão em «{acc.accounts}», ou abra «{t.haveReadToken}» e escreva o token de leitura. A sessão ou o token só se mantêm enquanto esta página estiver aberta: depois de recarregar, indique-os de novo. Sem HTTPS seguem sem cifra.",
      "Os nós, a cadeia de áudio, os alarmes, as cadeias e a automatização são pedidos de novo a cada {refresh} segundos.",
      "Enquanto o canto disser Dados simulados, os valores não foram medidos em equipamento real. Este software não foi validado em equipamento real.",
    ],
    history: [
      "As leituras que o servidor guardou de cada nó ao longo do tempo, um gráfico por leitura: telemetria (MPX, fonte, processamento) e o estado da sua cadeia de áudio. Escolha o nó e o intervalo. Apenas mostra.",
      "A linha é a média e a faixa sombreada vai da leitura mais baixa à mais alta de cada passo. Uma falha significa que não chegou nada. Aponte para um gráfico para ler um momento.",
      "O servidor define durante quanto tempo guarda as leituras; um nó só as envia se estiver configurado para isso. \"{history.csv}\" guarda os pontos apresentados.",
    ],
    glance: [
      "As leituras que importam, de todas as secções, num só lugar: nós, alarmes ativos, o nível, o desvio do relógio, os pacotes perdidos, o limitador de picos e o RDS de cada nó da cadeia, a via em uso e a fonte e o perfil da automação.",
      "Um travessão significa que nada comunicou esse valor.",
    ],
    nodes: [
      "Lista cada nó que o servidor comunica, com «{t.online}» ou «{t.offline}».",
      "«{t.noNodes}» significa que o servidor responde, mas nenhum nó lhe enviou nada. «{t.noServer}» significa que a consola não chega ao servidor.",
    ],
    alarms: [
      "Cada alarme ativo mostra o título, o que fazer, a gravidade, o nó e desde quando. Se o alarme trouxer uma leitura, ela também é mostrada, tal como quem o reconheceu.",
      "«{t.acknowledge}» é proposto a um operador, técnico ou administrador com sessão iniciada. Regista que o alarme foi visto; não o resolve.",
      "«{t.alarmHistory}» lista os últimos 20 acontecimentos: ativado, reconhecido e resolvido, por quem, e durante quanto tempo o alarme esteve ativo.",
      "«Idioma das mensagens de alarme noutros ecrãs» define o idioma em que o servidor as escreve para os ecrãs e aplicações que não escolhem um. «Como os nós as escrevem» é a definição de fábrica. Esta consola pede sempre o seu próprio idioma.",
    ],
    chain: [
      "Por cada nó da cadeia de áudio: nível em dBFS, desvio do relógio em ppm, pacotes RTP recebidos, perdidos e reordenados, limitador de picos e PI e PS do RDS.",
      "O limitador de picos está em «{t.limiterActive}» quando está a reduzir picos, em «{t.limiterIdle}» quando está ligado mas não é preciso, ou em «{t.limiterOff}».",
      "Esta secção apenas mostra. Aqui nada se ajusta.",
      "Os medidores de nível mostram o pico e o RMS da entrada, e o desvio, o piloto e o RDS do sinal composto, quando o nó os envia: zonas verde, âmbar e vermelha e pico retido. Um nó sem leituras diz isso.",
    ],
    network: [
      "As leituras de rede dos nós que reproduzem áudio da rede: o erro face ao tempo comum de reprodução e, com dois caminhos, qual traz pacotes, os que faltaram em cada um e a diferença entre ambos. Um valor em falta não se aplica.",
      "\"{net.alarm}\" levanta um aviso nos alarmes enquanto um caminho está sem dados. O áudio continua pelo outro.",
    ],
    redundancy: [
      "Mostra qual o ramo escolhido, principal ou de reserva, se a escolha é automática ou manual, a última comutação e o estado de cada ramo com os motivos.",
      "Um operador, técnico ou administrador com sessão iniciada tem «{ops.useMain}» e «{ops.useBackup}». «{ops.release}» aparece enquanto houver um ramo escolhido à mão, e «{ops.unlock}» enquanto a cadeia estiver bloqueada.",
      "Bloqueios: «{ops.lockFlapping}»; «{ops.lockSplit}».",
      "«{ops.history}» lista os últimos 20 acontecimentos. Tudo isto apenas escolhe um ramo; nunca liga a RF.",
    ],
    orders: [
      "Inicie sessão como operador, técnico ou administrador para ver e dar ordens.",
      "Escolha um nó e uma ordem. «{ops.identify}» não precisa de confirmação. «{ops.restart}» (apenas técnico ou administrador) e «{ops.stop}» exigem assinalar a confirmação antes de «{ops.send}».",
      "«{ops.latest}» lista as últimas 20 ordens, quem as enviou e como terminaram: {ops.sent}, {ops.acknowledged}, {ops.done}, {ops.rejected}, {ops.failed} ou {ops.timedOut}. Uma ordem enviada só está concluída quando o nó responde.",
      "Arrancar um transmissor não é oferecido. Se o servidor não tiver broker MQTT, nada é enviado.",
    ],
    automation: [
      "Mostra a fonte e o perfil escolhidos agora, o motivo (predefinido, programação, reserva por silêncio ou escolha manual) e a hora usada pela programação. Apenas escolhe uma fonte e um perfil; nunca liga a RF. Se o servidor tiver a automatização desligada, a secção diz «{auto.off}»",
      "Um operador, técnico ou administrador com sessão iniciada pode escolher à mão: fonte, perfil e «{auto.select}». Indique um número de minutos, ou deixe vazio para manter a escolha até «{auto.release}».",
      "«{auto.calendar}» mostra o que está programado em cada dia da semana e em datas únicas.",
      "Um técnico ou administrador tem «{auto.edit}»: fuso horário, fontes, perfis, o que se ouve quando nada está programado, entradas semanais ou com data. «{auto.save}» envia-a ao servidor, que a verifica. Se outra pessoa tiver alterado a programação entretanto, cancele e edite de novo.",
      "«{auto.history}» lista as últimas 20 alterações.",
      "A comutação por silêncio está na página «{air.title}».",
    ],
    silence: [
      "Mostra o que está no ar (fonte, perfil e motivo) e se a comutação por silêncio está ligada. Está desligada até um técnico ou administrador a ligar. Apenas escolhe uma fonte; nunca liga a RF.",
      "Com a comutação ligada, quando a fonte programada fica abaixo do nível durante o tempo indicado, é escolhida a fonte de reserva, e volta após o mesmo tempo de som. Uma fonte escolhida à mão é respeitada. «{auto.save}» envia as definições ao servidor.",
      "Precisa da automatização do servidor. Hoje os seus níveis vêm apenas da simulação.",
    ],
    emission: [
      "Uma linha por cada período com a mesma fonte, perfil e motivo: início, fim, duração e, se foi escolhido à mão, quem o fez. Escolha o intervalo; «{air.csv}» guarda as linhas mostradas.",
      "«{air.interrupted}» significa que o servidor parou durante o período: o seu fim é a última escrita. Os períodos simulados não são registo de uma emissão real.",
    ],
    silences: [
      "Uma linha por cada silêncio comunicado por um nó: nó, início, fim e duração, os mais recentes primeiro. «{air.csv}» guarda-os.",
      "«{quiet.record}» vem ligado de fábrica; um técnico ou administrador pode desligá-lo. «{air.interrupted}» significa que o fim é apenas o último momento conhecido.",
    ],
    warnings: [
      "Cada alarme e teste que o servidor enviou: tipo, nó, início, fim, quem e como terminou. O registo diz o que o servidor enviou e o que o nó recusou, não o que está no ar.",
      "Também figura o aviso iniciado no próprio nó (no seu painel ou por outro programa), com \"o próprio nó\" como autor; termina quando o nó retira o seu alarme.",
    ],
    retention: [
      "Durante quanto tempo o servidor guarda as leituras mostradas em «{history.title}». De fábrica, 24 horas. Um técnico ou administrador pode alterá-lo, até ao que couber no espaço livre em disco e na memória do servidor.",
      "Um tempo menor apaga as leituras mais antigas, após confirmação. 0 desativa o histórico.",
    ],
    transmitter: [
      "Escolha o nó de um transmissor para ver o que comunica: potência de saída, valor pedido, o seu máximo, frequência, encravamento, silêncio e avaria. Os valores de um nó simulado são inventados por ele: nada é medido.",
      "Para experimentar, na porta série do nó: set power_control 1, set max_power_w 300, reboot, sim normal, mqtt readings 2000. O máximo do nó prevalece (300 é só um exemplo).",
      "Um técnico ou administrador envia uma potência com «{tx.send}» e vê por baixo a resposta do nó. Uma avaria, o encravamento aberto ou o silêncio retêm a potência em 0 W. Nada aqui liga a RF; só foi experimentado com um nó simulado.",
    ],
    power: [
      "A potência que um transmissor deve ter ao longo da semana, por nó. Está desligado até se marcar «{power.on}» e guardar, e nenhuma potência passa de «{power.max}». O perfil só escolhe o que é mostrado.",
      "Com «{tx.sendOn}» desligado (de fábrica) nada chega ao nó, e «{tx.muteOn}» mantém-no em 0 W. Avaria, encravamento e silêncio passam à frente do horário e o motivo é mostrado. Só um administrador ou um técnico pode guardar. Nunca liga a RF. Um nó sem relatórios há 3 minutos deixa de reter e o horário retoma sozinho. Uma potência acima do máximo do nó é limitada a ele, com um aviso.",
    ],
    rds: [
      "O perfil (Básico, Intermédio, Avançado, Completo, RDS2) escolhe o que é mostrado e é memorizado para cada pessoa neste navegador. A partir de Avançado, o servidor gere os textos em direto de um nó: nomes e RadioText à vez, fontes de dados, horário por faixas e mensagens por horário, cada um com o seu interruptor, tudo desligado até o ligar. O RDS2 mostra o que o Completo mostra e a parte RDS2, desligada; não liga nada.",
      "O editor trabalha neste navegador e não exige sessão para editar. «{rds.open}» lê um ficheiro .rds e «{rds.save}» descarrega as definições como station-PI.rds.",
      "Contém o código PI (quatro algarismos hexadecimais), o nome do programa (até 8 caracteres, fixo ou deslizante), RadioText (até 64), o tipo de programa, as marcas de trânsito e outras, as frequências alternativas, a hora e até 8 outras redes (EON).",
      "O código de língua escolhe-se na lista da ETSI TS 101 756, com pesquisa por nome ou código.",
      "O nome do tipo de programa, os códigos alargados de país e língua, o nome longo, o RadioText Plus (título e artista) e a sequência de grupos são opcionais. A pré-visualização desenha o que foi escrito; não é a leitura de um recetor.",
      "Os problemas são listados por baixo dos campos; guardar e enviar ficam desativados até serem resolvidos. Quando as definições estão certas, o editor lista os nomes enviados a um recetor.",
      "Para as enviar a um nó, inicie sessão como operador, técnico ou administrador, escolha o nó RDS (a lista tem todos os nós, não apenas os de RDS), assinale a confirmação e prima «{rds.sendRds}». A resposta do nó aparece em «{ops.orders}». O envio para um nó real não foi experimentado.",
      "O tipo de programa 31 é o alarme de emergência: os recetores reagem a ele.",
      "O perfil completo acrescenta a entrada UECP, os grupos livres e as aplicações de dados abertos; o avançado, o horário que o nó segue e a entrada «a tocar». Tudo está desligado até o ligar.",
      "As entradas UECP e «a tocar» não têm palavra-passe: indique o único endereço permitido ou mantenha os portos numa rede de confiança. Enquanto uma estiver ligada, há um aviso no ecrã, em qualquer perfil.",
      "As mensagens de trânsito (TMC) e os alertas de emergência (EWS) estão no perfil completo. Ambos vêm desligados de fábrica, nestas definições (\"{warn.tmcOn}\", \"{warn.ewsOn}\") e no servidor (\"{warn.allowTmc}\", \"{warn.allowEws}\", que só um administrador altera). Nada disto foi verificado com um recetor.",
      "Um teste ou um alarme é iniciado por um administrador ou técnico: escolha o nó, assinale \"{warn.confirm}\" e prima \"{warn.startTest}\" ou \"{warn.startAlarm}\". Enquanto durar há um aviso vermelho em todos os ecrãs, com \"{warn.end}\". Termina sozinho ao fim de 30 minutos, salvo se a duração máxima indicar outra coisa (0: sem limite), e entretanto não vão outras definições para esse nó. Os operadores só podem iniciá-lo com \"{warn.allowOperator}\" ligado no servidor; é um administrador que o altera e vem desligado de fábrica.",
    ],
    accounts: [
      "Inicie sessão com o nome e a palavra-passe, e com um código ou um código de recuperação se tiver o segundo fator ativo. O servidor precisa de uma pasta de dados para ter contas.",
      "A primeira conta é criada com o token de administrador do servidor e tem de ser de administrador.",
      "Funções: um observador apenas lê; um operador também reconhece alarmes e dá ordens, exceto reiniciar um nó; um técnico pode ainda reiniciar nós e editar a programação; um administrador gere também as contas.",
      "Pode alterar a palavra-passe (12 caracteres ou mais) e ativar o segundo fator com o código QR. Os códigos de recuperação só são mostrados uma vez: guarde-os. Os novos substituem os anteriores.",
      "Um administrador cria e remove contas, altera funções e palavras-passe, repõe um segundo fator e transfere ou restaura uma cópia protegida por uma frase de acesso. O restauro pede que escreva restore e termina todas as sessões.",
      "O registo de auditoria, para um administrador ou técnico, mostra as últimas 100 entradas. Sem pasta de dados, perde-se quando o servidor reinicia.",
      "Cada campo de palavra-passe ou token tem um olho que mostra o que se escreve.",
    ],
    updates: [
      "Para um administrador ou técnico com sessão iniciada, ou com o token de administrador. O servidor recusa o que a sua função não permite, e pode ter as atualizações desligadas.",
      "Do servidor e do Studio mostra a versão instalada. Use «{t.upCheck}», ou «{t.upFromFile}» com o pacote (.tgz) e o respetivo ficheiro de assinatura (.sig.json).",
      "Só são aceites pacotes assinados. A partir daqui nada é instalado até escrever o nome do programa e premir «{t.upInstall}». Se a versão nova não estiver bem, volta a funcionar a anterior; «{t.upGoBack}» regressa a ela à mão.",
      "Aguarde cinco minutos entre instalações. Depois de atualizar o Studio, recarregue a página. Uma máquina simulada indica-o: ali nada de real é alterado.",
      "Por baixo dos programas estão os pacotes Debian da máquina: procure, leia a lista e escreva system para atualizar exatamente essa lista. Nenhum pacote é removido, a versão do Debian nunca muda e nada reinicia sozinho. Fica desligado enquanto a máquina não o permitir.",
      "Firmware de um nó, para um administrador: carregue uma imagem assinada, indique o nó, o endereço, o SHA-256 e o certificado (PEM) do seu painel e a palavra-passe do painel, e escreva o nome do nó. Nada disso é guardado. Fica desligado no servidor até ser ligado.",
    ],
    pairing: [
      "Dois interruptores, desligados de fábrica, que só um administrador altera: \"{pair.pairing}\" e \"{pair.discovery}\". Nenhum dá acesso a alguém: a pessoa continua a iniciar sessão.",
      "\"{pair.make}\" mostra um QR que serve uma vez, durante cinco minutos. Contém o endereço, a impressão digital do certificado e um código de utilização única; nem palavra-passe nem token. Na aplicação, escolha ler o código no ecrã de início de sessão.",
      "Com a descoberta ligada, a aplicação pode listar os servidores da rede local. Uma resposta na rede não prova quem a enviou: compare a impressão digital mostrada pela aplicação com \"{pair.fingerprint}\" aqui antes de a usar.",
    ],
    notices: [
      "Os relatórios programados do serviço de monitorização podem chegar por e-mail e Telegram. Só um administrador configura os canais, e ambos vêm desligados de fábrica.",
      "A palavra-passe e o token do bot escrevem-se aqui e não voltam a ser mostrados. Ao mudar o servidor de correio, a porta, a proteção ou o utilizador, escreva de novo a palavra-passe.",
      "\"{note.test}\" envia uma mensagem curta com as definições guardadas.",
    ],
    system: [
      "Para um administrador ou técnico com sessão iniciada, ou com o token de administrador.",
      "Mostra a versão do servidor, o tempo em funcionamento, a memória e o disco livres, a temperatura, a pasta de dados, o MQTT e as atualizações. Não se atualizam sozinhos: use «{sys.refresh}».",
      "«{sys.showLogs}» mostra as últimas 500 linhas do registo do servidor, que pode descarregar. «{sys.diagnostics}» guarda um ficheiro sem tokens, palavras-passe, nomes de conta nem endereços de rede; indica os nós.",
      "«{sys.restart}» só aparece se o servidor o permitir, e pergunta antes. As sessões terminam.",
    ],
    help: [
      "Cada secção tem a sua «{ui.panel}». Este painel reúne-as todas.",
      "Escreva uma ou várias palavras para procurar: são mostrados os temas que as contêm todas. Maiúsculas e acentos não contam.",
      "A ajuda descreve esta versão do Studio. O que um comando faz depende também da versão e das definições do servidor.",
    ],
  },
};
export default help;
