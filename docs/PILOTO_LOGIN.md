# Fundação visual e piloto de login

> Registro histórico da fase isolada encerrada. Painéis/adaptadores/fixtures citados foram removidos com autorização; os links antigos não estão ativos. Evidências anteriores são preservadas, sem comprovar servidor real. Estratégia atual em TESTES.md; inventário em LIMPEZA_DEMONSTRATIVOS.md.

Data: 07/12/2026. Etapa 1 autorizada pelo Pedro, incluindo uso da branch pedro/frontend. Etapa 0 aprovada. Próximos módulos não autorizados.

## Entrega

- index.html adaptado no próprio projeto; preservados formulário, IDs, names, autocomplete, obrigatoriedade, links e lógica compartilhada útil.
- global.css mantém os tokens existentes e acrescenta fontes locais licenciadas Damion/Inter/Sora, token de marca e gradientes reais do Figma.
- Novo autenticacao.css com escopo .pagina-login: layout grid/flex, espaçamentos, bordas, foco, painel e adaptação para janelas menores. style.css e demais páginas preservados.
- Ícone original do campo de senha extraído do Figma para src/assets/images/olho-login.svg. Marca renderizada com a fonte Damion, conforme nó de texto original; gradientes em CSS, sem screenshot como interface.
- autenticacao.js preserva alternância do tipo de senha e ARIA, protege campo ausente e atualiza botão também em change/pageshow. Login informa serviço indisponível sem navegação, autenticação fictícia ou requisição inventada.
- Fontes oficiais obtidas pelo Google Fonts e licenças SIL OFL do repositório oficial google/fonts. Nenhum pacote, framework ou build introduzido.
- tests/playground.html é painel local descartável, com controles de preferência de tema e restauração. Abre o index real; não duplica interface nem simula autenticação. tests/servidor-local.cjs serve arquivos em loopback para teste; não faz parte da aplicação.

## Referências consultadas

Figma Sender---Pedroca, página Sender - Desktop: login 2010:138 e loader 2009:301, com contexto e screenshots. Loader apenas consultado, sem implementação. Bordas e tipografia do login confirmadas por leitura programática sem mutação. Enviado feedback técnico ao Figma sobre o contexto que descrevia bordas sólidas apesar de screenshot e strokes em gradiente, conforme skill figma-design-to-code/figma-use.

Não há variante escura de autenticação no mapa. Login preserva o painel branco oficial nas duas preferências e usa color-scheme light; tema.js lê e conserva a preferência existente/sistema, sem adicionar um seletor ausente do design. Não foi criada interpretação visual escura sem referência.

## Testes executados

Ambiente: Node v26.13.1, servidor estático local em 127.0.0.1:4173, navegador integrado do Codex. Primeira execução do servidor no sandbox não ficou acessível; execução fora do isolamento, autorizada pela revisão automática e restrita ao loopback, permitiu testar normalmente.

| Verificação | Resultado |
|---|---|
| Comparação visual em 1440×900 | Render completo inspecionado contra screenshot Figma; marca, painel, fontes, gradientes, ícone e alinhamentos coerentes |
| Painel | DOM: x=630, y=164, 740×572; coincide com referência |
| Marca | DOM: x=50, y=339, 510×222; coincide com referência |
| Primeiro campo | Borda DOM: x=700, y=342, 600×64; coincide com referência |
| Botão e cadastro | DOM: botão x=700/y=572, 600×54; cadastro y=650, altura 30; coincide com referência |
| Ícone original | Arquivo SVG não vazio, raiz 28×28; carregado no navegador, geometria x=1252/y=448, 28×28 |
| Tipografia | Damion 128px na marca, Sora 40px/600 no título e 22px nos campos/botão, Inter 20px no apoio e 16px nos links; fontes locais e visual comparado |
| Campos vazios | Entrar desabilitado |
| E-mail inválido com senha | Entrar desabilitado |
| E-mail válido com senha | Entrar habilitado |
| Remoção da senha | Entrar volta a desabilitado |
| Mostrar senha por clique | type=text, aria-pressed=true, rótulo Ocultar senha |
| Ocultar por Espaço | type=password, aria-pressed=false |
| Clique em Entrar e envio por Enter | Mensagem de indisponibilidade em role=status; permaneceu no login, sem sucesso ou redirecionamento falso |
| Valores longos | E-mail longo e senha de teste longa não ampliaram o layout |
| Teclado | Tab de e-mail para senha e desta para visibilidade; contorno de foco sólido confirmado; ativação por teclado funcional |
| Tema | Claro salvo e mantido após reload; escuro salvo e sistema verificados; painel branco e texto escuro legíveis; preferência anterior restaurada pelo painel |
| Resoluções | 1440×900, 1366×768, 1920×1080, 1024×768 e 390×844 sem overflow horizontal; painel/campos/botão dentro da janela; screenshot completo da janela menor inspecionado |
| Links | Recuperação abre esqueci-senha.html e cadastro abre cadastro.html; não foi exercitado o fluxo dessas páginas |
| Console | Nenhum erro ou warning capturado na rodada final |
| Sintaxe | node --check aprovado em autenticacao.js, tema.js e interesses.js |
| Git/diff | git diff --check aprovado; alterações próprias revisadas; nenhum caminho de tests/ ou URL temporária importado na produção |

## Limites e pendências

- Testes manuais assistidos no navegador integrado; não há suíte Playwright instalada, validador HTML completo ou teste em múltiplos navegadores executado.
- Não testados: autenticação real, sessão, segurança, persistência de conta, envio de email/SMS, rate limit ou erros reais de rede. Dependem dos contratos e servidor.
- Não inventados requisitos de tamanho/complexidade de senha. Login reaproveita apenas required e validação nativa de email.
- Não há referência Figma específica para erro de serviço ou para login escuro. Mensagem acessível implementada sem afirmar erro de credenciais.
- Não testado bloqueio de armazenamento, indisponibilidade de fontes/imagens ou preferência de movimento reduzido emulada. Não há animações ou temporizadores novos.
- Código fixo 123456 e transições locais de cadastro/recuperação preexistentes permanecem fora do login e devem ser tratados na etapa 2 autorizada posteriormente. Não considerar autenticação/onboarding concluídos.
- Mudanças em global.css disponibilizam fontes locais para consumidores existentes; demais módulos não foram submetidos a regressão visual completa nesta etapa.
- AGENTS.md, docs/ e tests/ continuam ignorados em .git/info/exclude e não rastreados. Registro e painel ficam fora dos commits. Nenhum arquivo existente excluído e nenhum push ou alteração no Figma.
- Aguardar aprovação do piloto antes de iniciar módulos seguintes.

## Commits locais

A tentativa inicial foi recusada por ausência de identidade. Após autorização explícita, configurados user.name=Suawpe e user.email=pdrocagens@gmail.com exclusivamente em .git/config, com git config --local; nenhuma configuração global alterada.

- eb49132 — refactor: prepara fontes e tokens da base visual: global.css e oito arquivos de fontes/licenças.
- 157e129 — feat: implementa login desktop piloto: index.html, autenticacao.css, autenticacao.js e olho-login.svg.

Autores e exclusões locais conferidos; árvore Git limpa após os commits. Checagens de sintaxe de autenticacao.js/tema.js e git diff --check repetidas nesta conclusão. Os testes de navegador registrados acima são da implementação do piloto; não foram repetidos, pois não houve mudança no código ao concluir os commits. Nenhum push. Aguardando aprovação visual do Pedro antes da etapa seguinte.
