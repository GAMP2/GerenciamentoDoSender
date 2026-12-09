# Sender — instruções para o Codex

## Objetivo e limites
Integrar o Sender acadêmico do SENAI, com interface desktop aprovada e back-end original da Madu. Alterações incrementais no back-end autorizadas; preservar classes, métodos, entidades, UUIDs, nomes, organização e autoria. Código simples e compreensível pela turma. Não iniciar outro projeto. Friendship é o módulo funcional de amizade; FindLove é exclusivamente uma demonstração visual estática, sem matchmaking, busca real, envio de interesse, chat real ou integração com pessoas. Não conectar seus controles a serviços reais.

## Antes de editar
1. Leia `docs/PLANO.md`, `docs/FRONTEND.md` e `docs/PROGRESSO.md`. Consulte os demais documentos conforme o módulo.
2. Confira `git status --short`, `git branch --show-current`, `git diff` e `git diff --cached`. Preserve alterações anteriores da equipe; não descarte, faça stash ou misture mudanças alheias. Branch de trabalho: pedro/integracao. Preservar pedro/frontend, magaby, madu e main; não publicar nelas sem autorização. Não troque de branch com alterações não protegidas.
3. Comece por docs/CONTINUIDADE.md. Não repetir piloto, análises ou testes aprovados. Consultar referências pertinentes do Figma somente quando necessário; manter o design/animações aprovados e um único polimento visual ao final.

## Implementação
- HTML, CSS e JS nativos; preserve a organização `src/pages`, `src/styles`, `src/scripts`, `src/assets/images` e `index.html`. Não introduza frameworks, dependências ou build sem autorização.
- Funções e variáveis em português/camelCase; classes CSS em português/kebab-case, quatro espaços; preserve nomes existentes quando úteis. Prefira DOM, eventos e funções pequenas. Não invente arquiteturas, gerenciadores ou abstrações só para parecer sofisticado.
- Reaproveite HTML, lógica e assets úteis; reescreva CSS incompatível; consolide estados; peça aprovação para remover arquivos existentes. Não deixe cópias antigas, backups ou telas duplicadas no repositório.
- Fonte de verdade visual: página desktop do Figma. Consulte tela base, tema e estados pertinentes. Não converta cada frame em HTML; não copie React/Tailwind retornados por ferramenta. Não use screenshot como interface. Extraia recursos originais; se falhar, informe e não invente substitutos.
- Validação local não é autenticação nem segurança. Não invente endpoints, credenciais ou sucesso de servidor. Use os contratos pendentes de `docs/INTEGRACAO.md`. Não recriar playgrounds, mocks, fixtures de interface ou adaptadores simulados. Testes funcionais: Spring Boot real, MySQL local isolado e contas fictícias cadastradas pelos fluxos reais. Nenhum bypass em produção.
- Animações especiais somente em Descobrir, Solicitações e Conversas, com CSS/JS simples. Respeite movimento reduzido.

## Integração acadêmica
- Java/JS simples, métodos/funções nomeados e condicionais explícitas. Sem JWT, WebSocket, frameworks adicionais, Profiles, Docker obrigatório ou arquiteturas excessivas.
- HTTP em src/scripts/api.js; identidade/permissões por HttpSession, nunca localStorage. Interesses comparados por UUID no serviço existente.
- Próxima prioridade: Conversas básicas entre amigos, texto, histórico persistido e polling. Reaproveitar interface/classes da Madu; conferir participantes, amizade e bloqueios bilaterais no servidor.
- Aiven principal: variáveis externas e ddl-auto=validate; não escrever/testar no compartilhado sem autorização. Testes automatizados: MySQL local, update somente local e Mailpit local. Resend principal, sem e-mail externo em testes.
- Nunca versionar .env preenchido, .local, bancos, certificados, truststores, tokens ou credenciais. Criptografia de senhas dispensada no escopo acadêmico; manter validações/permissões básicas e contas fictícias nos testes.
- SMS/Suporte adiados, interfaces preservadas, sem sucesso simulado. Upload e recuperação completa pendentes. Guia de estudo baseado no código definitivo ao estabilizar.

## Execução e Git
Trabalhe por módulo. Apresente plano breve e mudanças de alto impacto; execute, verifique, corrija e registre. Pare somente em bloqueio relevante, decisão de produto, exclusão de arquivos existentes; não peça permissão para cada detalhe de CSS. Não declare teste executado se não executou.
- Commits locais pequenos e coerentes após etapa verificada, mensagens em português, por exemplo `feat: atualiza autenticacao`. Confira diff e stage apenas arquivos próprios; não use `git add .` indiscriminadamente. Informe hash, arquivos, testes e pendências.
- Proibido push, merge, rebase, reset destrutivo, force push, exclusão de branch ou reescrita de histórico sem autorização explícita. Não tocar no trabalho alheio.
- Atualize `docs/PROGRESSO.md` a cada etapa. Na entrega, informe o que não foi testado e o que depende do servidor. Documentação, scripts portáteis e testes úteis compartilhados nesta branch; recursos demonstrativos descartados não devem ser recriados.
