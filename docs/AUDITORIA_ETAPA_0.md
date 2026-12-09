# Auditoria inicial — etapa 0

Data: 07/12/2026. Escopo: inspeção do repositório, documentação, referências Figma, extração de recursos e disponibilidade de ferramentas. Piloto não iniciado. Nenhuma interface implementada, arquivo excluído, alteração no Figma, commit ou push.

## Repositório e branch

- Lidos AGENTS.md e todos os documentos de docs/, incluindo o JSON do mapa.
- Branch atual: `pedro/frontend`. HEAD: `74110cf232e3781ba4a7344160fcfb109dcc3c3d` (`feat:Tela sobre meu amigo`). `magaby` e a referência local `origin/magaby` apontam para o mesmo commit. Não houve fetch; isso não confirma o estado remoto atual.
- `git status --short`, `git diff` e `git diff --cached` vazios no início. Nenhuma alteração anterior precisou ser protegida ou movimentada. Nenhuma troca de branch.
- A escolha da branch pelo Pedro continua pendente de confirmação antes de alterar código; a existência da branch não substitui essa confirmação.
- `core.autocrlf=true`: index e scripts/CSS têm LF no índice e CRLF na cópia de trabalho. Evitar alterações em massa de fim de linha.
- Base viva contém index.html, 20 arquivos em src/pages (19 HTML e Sobre-meu-amigo sem extensão), três scripts, dois CSS e 46 imagens (40 SVG e seis PNG). Sem framework, manifesto de dependências ou build no inventário.

## Exclusões locais do Git

Verificado por `git check-ignore -v` e `git ls-files AGENTS.md docs tests` (nenhum arquivo rastreado nesses caminhos).

| Caminho | Regra local |
|---|---|
| AGENTS.md | .git/info/exclude:8 — /AGENTS.md |
| docs/ | .git/info/exclude:9 — /docs/ |
| tests/ | .git/info/exclude:10 — /tests/ |

Não existe .gitignore na raiz; as exclusões são locais, como solicitado. Adição normal respeita essas regras. Não usar `git add -f` nesses caminhos. O registro desta auditoria e suas amostras não entram em commits normais.

## Integração com o Figma

- MCP de leitura funcional no arquivo Sender---Pedroca, página Sender - Desktop (2003:74). Apenas ferramentas de leitura/exportação utilizadas; permissão de escrita não foi exercitada.
- Mapa válido: 373 referências, sem IDs repetidos; todos os IDs encontrados no primeiro nível da página e nenhum nome divergente. Página atual contém 384 nós de primeiro nível.
- Onze nós fora do catálogo: 2037:1996 Heart; 2037:1997 Hand Drawn Heart; 2037:1998 Love; títulos 2064:10640 CADASTRO E RECUPERAÇÃO, 2069:11519 SOLICITAÇÕES, 2064:10643 FEED, 2064:10644 CONFIGURAÇOES, 2064:10645 CONVERSAS, 2064:10641 PERFIS, 2090:12101 OPCOES DE SEGURANCA; e 2090:12099 Rectangle 43. A diferença não indica onze telas faltantes.
- Login 2010:138: frame 1440×900, marca à esquerda e formulário 740×572 em x=630/y=164; campos 600×64. Render exportado e inspecionado visualmente.
- Loader 2009:301: frame 1440×900, mensagem “Seu feed está sendo criado” e barra de progresso; função confirmada pelos metadados. O nome duplicado é real, mas os papéis estão corretamente diferenciados na documentação.
- Perfil Friendship claro confirma navegação de 220 px, conforme DESIGN_SYSTEM.md.
- Não foi feita auditoria pixel a pixel de todos os frames, nem leitura detalhada de todos os estilos, temas, chips ou estados de erro. Duplicatas de vazios e referência de falha continuam para verificação por módulo.

## Extração de recursos

- Exportação MCP do login retornou dois SVGs vetoriais e nenhum raster original nesse frame; isso não demonstra falha de extração.
- Nó de avatar 2003:97 retornou duas imagens originais PNG, além do render do nó.
- Amostras efetivamente baixadas para tests/auditoria/: icone-login.svg (1.109 bytes), original-perfil.png (593.174 bytes) e login-referencia.png (697.009 bytes). A última é apenas referência de auditoria; não será utilizada como interface.
- A primeira tentativa no sandbox falhou na resolução do domínio. A repetição com acesso de rede aprovado concluiu os downloads. URLs temporárias não foram incorporadas ao aplicativo ou à documentação.
- Dezessete dos quarenta SVGs existentes contêm imagens raster embutidas. Não se verificou identidade entre cada asset local e cada original do Figma; reutilização deve ser decidida por módulo.

## Ferramentas e verificações

- Node v26.13.1 disponível. `node --check` passou nos três scripts: autenticacao.js, interesses.js e tema.js.
- Navegador integrado selecionado com sucesso. API anuncia DOM/locators Playwright, screenshots, console e controle de viewport. Brave também aparece como app nativo em execução; não foi controlado.
- Live Server 5.7.10 instalado no VS Code. Não foi iniciado servidor nem verificado acesso localhost nesta etapa.
- Playwright, @playwright/test e Puppeteer não resolvem como dependências do projeto. Isso não impede o uso da API de navegador integrada. Nada instalado.
- Alias python.exe não executa; py informa ausência de Python instalado. Node permite preparar servidor estático posteriormente, sem dependências.
- Verificação estática de href/src nos 21 documentos, incluindo Sobre-meu-amigo, encontrou sete referências locais inexistentes, uma diferença de caixa e quinze referências vazias ou apenas #. Não é validação HTML completa nem teste de HTTP.
- Não executados: fluxos de formulário, console da aplicação, testes de teclado/foco, temas, responsividade, comparação visual do aplicativo, testes de servidor/persistência/autorização ou multiusuário.

## Divergências e dependências

1. PLANO.md sugere commit de documentação na etapa 0, mas docs/ deve permanecer ignorado localmente. Registro feito apenas localmente; nenhum arquivo rastreado próprio para justificar commit vazio ou inclusão forçada.
2. FRONTEND.md descreve a base antiga mobile, mas style.css já possui media query desktop a partir de 900 px. Essa adaptação usa sidebar de 80 px, diferente dos 220 px oficiais; precisa ser revisada, não assumida inexistente.
3. Login usa classes autenticacao/tela/corpo/borda/botao sem regras correspondentes nos CSS atuais; não contém o bloco da marca visível no Figma. Demais telas de autenticação compartilham essas classes. Constatação de código, sem execução visual do app.
4. Referências inexistentes: index.html relativo em cadastro.html, esqueci-senha.html, nova-senha.html e senha-alterada.html; alta-fidelidade.css em editar-perfil.html; tela-romance.html e configuracoes.html em tela-inicial.html. Imagem-casa.svg difere de imagem-casa.svg e pode falhar em hospedagem sensível a caixa.
5. Link rotulado Conversas aponta para esperando-match.html em tela-inicial.html e editar-perfil.html, apesar de mensagens.html existir. Configurações e telas completas de solicitações ainda não estão implementadas.
6. autenticacao.js aceita código fixo 123456; quatro páginas mostram essa instrução. Cadastro, verificação e recuperação avançam por redirecionamento local sem confirmação de servidor. Login apenas avisa que depende do back-end. Nenhuma correção foi feita nesta etapa.
7. codigo-sms_cadastro.html aponta diretamente para tela-inicial.html, pulando o onboarding documentado. bemvindo.html contém progresso sem transição para perfil. Scripts inline de onboarding apenas navegam, sem persistência.
8. Tema não é global: tema.js é carregado apenas em editar-perfil.html. Botão de tema usa emojis. global.css define fontes, mas só style.css importa Inter/Sora; Damion não está carregada. O token de botão ainda define Roboto Mono.
9. match.html e estados de convite/espera usam title como conteúdo do body; Sobre-meu-amigo não tem extensão HTML e contém atributo alt com aspas malformadas. Algumas páginas não carregam folha de estilos.
10. interesses.js pressupõe pesquisa e contador presentes; precisa de proteção antes de reutilizar em outros contextos.
11. Não foram encontradas chamadas fetch/XMLHttpRequest/WebSocket nos HTML/JS inspecionados. Contratos de servidor permanecem indefinidos. A existência de ações no Figma não autoriza implementar serviços FindLove: permanece estritamente demonstração visual estática.

## Próxima decisão

Aguardar autorização do Pedro para iniciar a etapa 1 (base visual e login piloto), confirmando a branch pedro/frontend. Nenhuma implementação foi iniciada. Conferir contexto detalhado, estilos e recursos necessários ao piloto somente dentro dessa próxima etapa autorizada.
