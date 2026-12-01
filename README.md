# DOSE — Apresentação do dispenser de balas

Abra `index.html` no navegador. A apresentação funciona diretamente da pasta, sem instalação e sem conexão com a internet.

- Os slides avançam automaticamente a cada **20 segundos** e voltam ao início ao terminar. No rodapé, use **Pausar / Continuar** ou escolha um intervalo de **10, 20, 30 ou 40 segundos**.
- A passagem automática aguarda o fechamento dos diagramas ampliados e o fim da simulação. Também aguarda enquanto a aba está em segundo plano ou a impressão está aberta.
- Para navegar manualmente, use os capítulos, as setas na parte inferior ou as teclas **← / →**. Cada navegação reinicia o tempo do slide.
- **F** ou **Apresentar** ativa a tela cheia; **Esc** sai.
- **Home / End** acessam o primeiro ou o último slide.
- No celular, deslize horizontalmente para trocar de slide e verticalmente para ler o conteúdo.
- Nos slides de desenho técnico e eletrônica, use o ícone de expansão para ampliar os diagramas.
- No slide de funcionamento, simule o ciclo do canal A.
- O comando de impressão do navegador inclui todos os slides e pode salvar um PDF.

## Conteúdo

Oito slides sobre visão geral, problema e solução, uso dos dois servos, desenho técnico, comunicação Wi-Fi, sequência de operação, materiais e especificações. Desenhos vetoriais reconstruídos a partir das fotos e dos materiais informados; não substituem um desenho de fabricação.

A capa identifica o Projeto Embarcados, a matéria Sistemas Embarcados, o professor **Breno Lisi Romano** e o **IFSP — Campus São João da Boa Vista**. Grupo: Larissa da Silva Pereira, Adrian Elias Franco, Arthur Cavalari Martins, Cauan Abreu de Almeida e Derek Cazarin da Silva. O logo local em SVG reproduz a referência fornecida e funciona sem internet.

Estrutura confirmada: um cano de PVC utilizado nos dois reservatórios, dois funis, duas tábuas de madeira para base e suporte e cinco parafusos de fixação. Eletrônica: um ESP32 com Wi-Fi, dois microservos SG90, uma protoboard de 400 furos, jumpers, fiação e conectores. Valor total informado: **R$ 96,35**. Dimensões, modelo exato da placa, fonte, pinos e parâmetros reais do firmware não foram informados.

Montagem prevista: o ESP32 fica preso à face externa traseira do suporte de madeira, com conexões de controle para os dois SG90. O render apresenta essa posição em perspectiva traseira e o desenho técnico mostra a instalação. Os fios ilustram controle e referência comum; a alimentação dos servos permanece separada, conforme o diagrama eletrônico. Não foram definidos números de GPIO ou pontos de fixação dimensionados.

Fluxo informado: o visitante escaneia um QR Code, escolhe o doce no celular, o pedido chega ao ESP32 pela rede Wi-Fi e o servo correspondente abre a saída para a porção descer pelo funil. Cada servo atende um dos dois reservatórios. O self checkout é apresentado como autoatendimento digital; não foram fornecidos detalhes de pagamento. A falta de controle de estoque e consumo aparece como problema motivador, sem afirmar que um recurso de monitoramento esteja implementado.

O QR representado no diagrama é ilustrativo. A apresentação não hospeda o sistema de pedidos nem se conecta ao hardware.

Edite os textos em `index.html`, o visual em `styles.css` e as interações em `app.js`. Os desenhos estão em `assets/`.

Referências nominais do SG90 podem variar conforme fabricante/versão. Os valores elétricos são orientações de integração; não são medições deste protótipo. A simulação usa tempos ilustrativos e não controla o hardware.
