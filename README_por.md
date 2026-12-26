<!-- =============================================================================
NEXUSWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/NEXUSWAVE_BANNER.svg" alt="NEXUSWAVE-STUDIO banner" width="100%">
</p>

# NEXUSWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <b>Português</b>
</p>

### Consola web do NEXUSWAVE

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**Ponto da situação:** versão 0.1.0. Por agora há as primeiras peças da cadeia de áudio, contas opcionais e atualizações desligadas por predefinição, experimentadas apenas com testes automáticos e em simulação; as restantes funções abaixo estão previstas. Nada foi experimentado em hardware real.

| | |
|---|---|
| Testes | 152 (`node --test`) |

## Resumo

O NEXUSWAVE é uma plataforma modular de nós, subsistemas e ferramentas para gerar, processar, distribuir, supervisionar e controlar a radiodifusão FM analógica. Trabalha com MPX em banda base; não gera nem amplifica RF.

A consola no navegador para gerir um ou vários nós através do servidor. Os nós mantêm a sua autonomia. Hoje mostra o estado do servidor e a lista de nós. Tem também uma vista da cadeia de áudio, lida do servidor com um intervalo definido num ficheiro de definições (cinco segundos por predefinição, nunca abaixo de um), com os valores simulados pelo servidor marcados como simulados; os seus erros de API trazem o estado HTTP e o código do servidor. Só foi aberta num navegador sem janela, para fazer as capturas abaixo. Com um servidor que pede um token de leitura, pede-o à pessoa e guarda-o apenas na memória da página. Tem um painel de contas (início de sessão com segundo fator opcional e, conforme a função, gerir contas, ler o registo de auditoria e guardar ou repor uma cópia cifrada) e um painel de atualizações para o administrador, que precisa das atualizações ligadas no servidor, onde estão desligadas por predefinição. Os temas de cor escolhem-se no cabeçalho. Os painéis de contas e de atualizações não foram experimentados num navegador com o servidor e, dos temas, só se viu o da marca. Um editor de RDS verifica as definições de uma estação e guarda-as num ficheiro; um operador, técnico ou administrador com sessão pode também enviá-las a um nó RDS através do servidor. O envio não foi experimentado com um nó real. O editor aceita também o nome do tipo de programa, os códigos de país e de língua, o nome longo, o RadioText Plus e uma sequência de grupos, e desenha uma pré-visualização do que foi escrito. Mostra os alarmes ativos e o seu histórico, com o título e a ação de cada um nos oito idiomas, e permite aos papéis autorizados confirmá-los. Este painel não foi visto num navegador. Uma área de Histórico desenha as leituras que o servidor guarda de cada nó, de 15 minutos a 30 dias, com os valores simulados marcados e descarga em CSV; experimentada apenas com leituras inventadas e simuladas. Tem um horário de potência numa área de Emissor, um editor de RDS com cinco perfis, de Básico a Completo e RDS2, e a partir do Avançado os textos em direto de um nó, uma página de emissão com a passagem para uma fonte de reserva em caso de silêncio (desligada até ser ligada) e o registo de emissão com descarga em CSV, e a definição de quanto tempo o servidor guarda o histórico. Tudo funciona apenas sobre a simulação e precisa de um NEXUSWAVE-SERVER com essas rotas. A área de Emissor mostra também o que o nó de um emissor comunica, envia à mão um valor de potência e diz o que mantém a potência em zero, e a área de Emissão tem um registo de silêncios com descarga em CSV; experimentado com mensagens de nó inventadas, não com um nó. A sua área Sistema emparelha um telemóvel por QR e liga a descoberta do servidor na rede local, ambos desligados de fábrica e alterados por um administrador. A área Transmissor avisa também quando uma potência foi limitada ao máximo do nó, e deixa de mostrar a potência como retida num nó cujo relatório é antigo. Apenas testes automáticos; não experimentado com um telemóvel. O seu editor RDS tem ainda, no perfil Completo, as mensagens de trânsito (TMC) e os avisos de emergência (EWS), desligados de fábrica: os interruptores do servidor, um teste ou alarme que pede confirmação, um aviso em todas as áreas enquanto está ativo, o tempo máximo e o registo de avisos. Não verificado com nenhum recetor. Um administrador pode permitir que os operadores iniciem um alarme ou teste de emergência a partir da consola (desligado de fábrica). A página de atualizações pode ainda atualizar os pacotes Debian da máquina e enviar firmware assinado a um nó, ambas desligadas até serem ligadas e experimentadas apenas em simulação.

## Capturas de ecrã

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="Consola com o menu por áreas e as leituras num relance, aspeto escuro (o predefinido). Dados simulados: a cadeia simulada do servidor e sinais de vida do NEXUSWAVE-TEST." width="80%">
</p>

<p align="center"><em>Consola com o menu por áreas e as leituras num relance, aspeto escuro (o predefinido). Dados simulados: a cadeia simulada do servidor e sinais de vida do NEXUSWAVE-TEST.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="O mesmo ecrã com o aspeto claro, escolhido no cabeçalho, com dados simulados." width="80%">
</p>

<p align="center"><em>O mesmo ecrã com o aspeto claro, escolhido no cabeçalho, com dados simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="À largura de um telemóvel, com dados simulados." width="40%">
</p>

<p align="center"><em>À largura de um telemóvel, com dados simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="O ecrã de início de sessão de um servidor que pede quem está a ler." width="70%">
</p>

<p align="center"><em>O ecrã de início de sessão de um servidor que pede quem está a ler.</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="A área da cadeia de áudio: cada nó e a cadeia principal e de reserva, simuladas." width="70%">
</p>

<p align="center"><em>A área da cadeia de áudio: cada nó e a cadeia principal e de reserva, simuladas.</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="A área de automação, com níveis simulados. Só escolhe uma fonte e um perfil." width="70%">
</p>

<p align="center"><em>A área de automação, com níveis simulados. Só escolhe uma fonte e um perfil.</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="As ordens aos nós, num grupo à parte no fim do menu. Não se oferece ligar um transmissor." width="70%">
</p>

<p align="center"><em>As ordens aos nós, num grupo à parte no fim do menu. Não se oferece ligar um transmissor.</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="O editor de RDS com definições inventadas e a pré-visualização do que dizem. É um desenho do que foi escrito, não a leitura de um recetor; nada é enviado." width="70%">
</p>

<p align="center"><em>O editor de RDS com definições inventadas e a pré-visualização do que dizem. É um desenho do que foi escrito, não a leitura de um recetor; nada é enviado.</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="O histórico de leituras de um nó, da cadeia de áudio simulada do servidor: todos os valores são simulados." width="70%">
</p>

<p align="center"><em>O histórico de leituras de um nó, da cadeia de áudio simulada do servidor: todos os valores são simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="Emissão: o estado das fontes, o registo de silêncios e o de avisos, com dados simulados." width="70%">
</p>

<p align="center"><em>Emissão: o estado das fontes, o registo de silêncios e o de avisos, com dados simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="A área do emissor e o seu horário de potência. Os nós são simulados; nada é emitido." width="70%">
</p>

<p align="center"><em>A área do emissor e o seu horário de potência. Os nós são simulados; nada é emitido.</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="Sistema: retenção, emparelhamento de um telemóvel e servidor, com os interruptores desligados de fábrica." width="70%">
</p>

<p align="center"><em>Sistema: retenção, emparelhamento de um telemóvel e servidor, com os interruptores desligados de fábrica.</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="Ajuda e acerca de: versões e ligações." width="70%">
</p>

<p align="center"><em>Ajuda e acerca de: versões e ligações.</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="Contas, cópia de segurança e registo de auditoria, com um administrador criado para a captura. As horas do registo estão tapadas." width="70%">
</p>

<p align="center"><em>Contas, cópia de segurança e registo de auditoria, com um administrador criado para a captura. As horas do registo estão tapadas.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Ativar o segundo fator. O código QR e o segredo estão tapados." width="70%">
</p>

<p align="center"><em>Ativar o segundo fator. O código QR e o segredo estão tapados.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Códigos de recuperação, mostrados uma única vez (aqui tapados)." width="70%">
</p>

<p align="center"><em>Códigos de recuperação, mostrados uma única vez (aqui tapados).</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="Atualizações com o simulador do servidor: uma versão inventada para o ensaio, verificada e à espera." width="70%">
</p>

<p align="center"><em>Atualizações com o simulador do servidor: uma versão inventada para o ensaio, verificada e à espera.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="O tema claro da marca, com dados simulados." width="70%">
</p>

<p align="center"><em>O tema claro da marca, com dados simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="O tema Forest, com dados simulados." width="70%">
</p>

<p align="center"><em>O tema Forest, com dados simulados.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="O tema escuro de alto contraste, com dados simulados." width="70%">
</p>

<p align="center"><em>O tema escuro de alto contraste, com dados simulados.</em></p>

## Estado do projeto

🟢 Feito e verificado · 🟡 Funciona, com limites conhecidos · 🟠 Feito em parte ou por verificar · 🔴 Por fazer

| Área | Estado | O que significa aqui |
|---|---|---|
| Software | 🟠 | Escrito em parte: o estado da cadeia de áudio, os alarmes, o token de leitura, as contas e as atualizações estão escritos e experimentados apenas com testes e em simulação; outras funções previstas não estão escritas. |
| Testes | 🟠 | Testes automáticos com dados sintéticos e dobles; sem equipamento real, sem broker real e sem navegador. |
| Hardware | 🔴 | Nada correu em hardware real. |
| Documentação | 🟠 | Oito README e primeiras notas; crescerá com o código. |

## Âmbito previsto

- Visão geral dos nós e da sua saúde
- Configuração e comandos com confirmação
- Oito idiomas e temas de cor, claros, escuros e de alto contraste

## Arquitetura

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - Arquitetura" width="100%">
</p>

Partes principais: Overview, Node list, API client.

## Estrutura do repositório

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - Estrutura do repositório" width="100%">
</p>

## Primeiros passos

Clone o repositório e execute a verificação e os testes (Python 3.11 ou superior; as restantes ferramentas dependem da linguagem do repositório):

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## Regras básicas

- Nada aqui está validado em hardware real; os resultados vêm de documentos, testes ou simuladores.
- As proteções críticas são físicas ou de um controlador independente; nenhuma função ou comando as anula e cada nó mantém autonomia local.
- Na bancada, use carga fictícia ou nenhum andar de RF e cumpra a lei do seu país.

## Repositórios relacionados

**NEXUSWAVE** é composto por repositórios independentes. Cada um tem a sua versão, os seus testes e o seu README; esta é a família completa:

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - Documentação, marca e gerador de README do NEXUSWAVE
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - Contratos, modelos e esquemas partilhados do NEXUSWAVE
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - Contrato HTTP, WebSocket e MQTT com versão do NEXUSWAVE
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - Bibliotecas cliente da API do NEXUSWAVE
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - Simuladores, vetores de conformidade e bancadas do NEXUSWAVE
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - Algoritmos DSP reutilizáveis e motores MPX e RDS
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - Software embebido comum dos nós NEXUSWAVE
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - Áudio IP para MPX estéreo e RDS
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - Nó de geração RDS
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - Nó de processamento de áudio e redundância de fontes
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - Monitor e analisador de áudio, MPX e RDS
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - Telemetria, alarmes e controlo autorizado de transmissores
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - Servidor de API do NEXUSWAVE
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - Transporte, descoberta e comunicação segura
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - Serviço de telemetria e alarmes do servidor
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - Componentes web partilhados e regras de design
* **NEXUSWAVE-STUDIO** (este repositório) - Consola web do NEXUSWAVE
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - Ecrã tátil local de operação
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - Eletrónica, mecânica e cadeia MPX analógica
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - Utilitários de teste, diagnóstico e manutenção
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - Instala e atualiza o NEXUSWAVE num computador
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Operação remota e supervisão em Android
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - Operação e supervisão remotas no iPhone
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - Estado e alarmes num relógio Wear OS

## 👤 Autor

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## Licença

GPL-3.0-or-later. Ver [LICENSE](LICENSE). Verifique as licenças do código de terceiros antes de o reutilizar.
