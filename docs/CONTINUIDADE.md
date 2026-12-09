# Sender — continuidade para outro integrante

Estado em 09/12/2026. Este índice reúne a documentação existente; não repetir auditorias ou testes já aprovados.

## Escopo e regras

Projeto acadêmico do SENAI, **desktop**, HTML/CSS/JS nativos e Spring Boot/MySQL. Código simples e explícito, compreensível pelos alunos. O back-end original da Madu é a base: preservar estrutura, métodos, entidades, UUIDs, relacionamentos, DTOs, mappers, nomes e autoria. Corrigir incrementalmente, sem reconstrução geral, frameworks extras, JWT, WebSocket, Spring Profiles ou Docker obrigatório.

Branch de desenvolvimento: **pedro/integracao**. Preservar main, magaby, madu e pedro/frontend. Nesta transferência, somente a publicação de pedro/integracao está autorizada; futuras publicações precisam de autorização. Não reaplicar cegamente os recortes já publicados nas branches da equipe.

FindLove exclusivamente visual, estático e inerte. Não recriar playgrounds, mocks, fixtures de interface ou adaptadores simulados. Não inventar sucesso. SMS e Suporte adiados, interfaces preservadas. Uma revisão visual geral ao final; guia de estudo baseado no código definitivo quando estabilizar.

## Funcionalidades e evidências

- Sete interfaces desktop aprovadas com temas/animações; isso não comprova integração de todos os módulos.
- api.js centraliza HTTP, cookies, JSON, vazios e erros; login, sessão e logout reais por HttpSession. localStorage não autentica.
- Cadastro/onboarding por etapas, validações e duplicidades, e-mail obrigatório, rascunho em sessão e persistência final atômica. Sem senha em storage ou contas incompletas.
- Perfil próprio/visitante na mesma tela, edição textual, logout, interesses por UUID comparados no Java e destaque dos compartilhados sem ocultar os demais.
- Feed/Descobrir, busca @, solicitações recebidas/enviadas, envio/aceitação/recusa/cancelamento, remoção de amizade, bloqueio/desbloqueio e sincronização entre telas/abas; privacidade, permissões e bloqueios bilaterais.
- Resend principal preservado; EmailService único para cadastro e recuperação original. Mailpit local comprovou envio/recebimento/verificação e cadastro final. Resend externo não homologado.
- Aiven: SELECT 1, TLS ativo e Hibernate validate aprovados em 09/12/2026, sem escrita. MYSQL_SSL_MODE=REQUIRED foi o modo efetivo: cifra sem verificar certificado/hostname. VERIFY_IDENTITY continua padrão do código e requer truststore. Compartilhado sempre validate; update somente local.

Resultados existentes: login 57 verificações iniciais/53 de regressão; cadastro 71 independentes mais fluxo positivo no navegador (código recebido, usuário/interesses persistidos e autologin); perfil 51; social 27 + 74 + 87 = 188. Conciliação: compilação, dois testes Java locais e regressão real Mailpit aprovados. Aiven foi validada somente para conexão/schema, não para todos os fluxos. Nenhum teste funcional repetido nesta transferência. contextLoads e testes antigos com adaptadores não comprovam funcionalidades reais.

## Próxima prioridade: Conversas básicas entre amigos

Integrar lista/acesso, mensagens de texto, histórico persistido e atualização automática por consultas periódicas. Reaproveitar mensagens.html, conversas.js/conversas.css e os ConversaController/Service/Repository, MensagemController/Service/Repository, entidades, DTOs e mappers da Madu. Ver [INTEGRACAO.md](INTEGRACAO.md), [CONVERSAS_ETAPA_6.md](CONVERSAS_ETAPA_6.md) e análise existente, confirmando somente os contratos dos métodos envolvidos.

Identidade/autoria da HttpSession; verificar participantes, amizade e bloqueios bilaterais no servidor. IDs independentes para pessoas, conexões, conversas e mensagens. Texto externo renderizado com segurança. Distinguir histórico desconhecido, vazio e erro recuperável. Entrega/leitura dependem de informação real, nunca de timers; polling não prova leitura. Preservar rascunho em falha e não confirmar envio sem resposta real. Testar sessões independentes, persistência após nova leitura e acessos indevidos com contas fictícias locais.

Depois: upload real/imagens, recuperação completa e alteração de e-mail com confirmação, demais configurações/privacidade e complementares. SMS/Suporte adiados. Botão direto de conversar no perfil visitante precisa confirmar o design antes de adicionar. Preservar as interfaces existentes. Criptografia de senhas foi dispensada pela professora; manter permissões/validações básicas e registrar limitações, sem impor arquitetura profissional. Não usar contas/senhas pessoais nos testes.

## Preparar outra máquina

1. Clone o repositório da equipe com a branch pedro/integracao e abra a raiz no VS Code. Configure sua própria identidade Git. Não copiar .git/config, .local ou credenciais de outro computador.
2. Instale JDK 25, Node.js e MySQL 8.0. Defina JAVA_HOME e PATH somente na sua máquina; instale as recomendações de .vscode/extensions.json. Maven Wrapper incluído; sem dependência de IntelliJ.
3. Disponibilize o Mailpit oficial portátil no PATH ou em .local/ferramentas/mailpit.exe. Não instalar serviços nem contornar bloqueios do Windows sem autorização.
4. Execute **Sender: preparar ambiente** e **Sender: iniciar local**. O script gera configuração/credenciais locais novas, MySQL isolado 127.0.0.1:3308 e schemas sender_integracao/sender_testes. JPA gera a estrutura a partir das entidades, sem SQL externo.
5. Front http://127.0.0.1:4173, API http://127.0.0.1:8080, caixa Mailpit http://127.0.0.1:8025 e SMTP 1025. Não misturar localhost/127 numa sessão.
6. Para a execução principal, seguir [BANCO.md](../demo/BANCO.md) e [EXECUCAO.md](../demo/EXECUCAO.md): copiar demo/.env.example para demo/.env privado, obter credenciais privadamente com a responsável e executar Maven/JAR dentro de demo. Variáveis de ambiente/Azure prevalecem. Não colocar credenciais na URL ou no chat. Nenhum caminho pessoal anterior é necessário.
7. **Sender: iniciar completo** usa Aiven/Resend; **Sender: iniciar local** usa MySQL isolado/Mailpit. Não executar testes/escritas no compartilhado nem enviar e-mails externos sem autorização.

Os scripts versionados resolvem caminhos a partir do checkout e geram .local na nova máquina. [AMBIENTE.md](../AMBIENTE.md) contém comandos, tarefas e pré-requisitos detalhados. .env, .local, bancos, certificados/truststores, tokens, logs e compilados não são enviados.

## Reutilizar os testes

- Tarefa **Sender: testes MySQL**: teste Java com URL/schema local fixados, import .env desativado e update somente local.
- Scripts HTTP reais: scripts/testar-login.cjs, testar-perfil.cjs, testar-cadastro.cjs e testar-social.cjs; tarefas VS Code já disponíveis. Social sem opção verifica descoberta; --amizades e --bloqueios selecionam incrementos.
- Cadastre novas contas fictícias pelo fluxo real com Mailpit. Crie privadamente .local/contas-login.json com objetos a/b contendo id, email e senha dessas contas; social usa .local/contas-social.json com a/b/c. Esses arquivos referenciam contas já persistidas, não simulam respostas ou autenticação. Não versioná-los.
- Perfil/social alteram e restauram dados das contas locais e usam SQL local de apoio. Conferir pré-condições nos scripts; não usar contas pessoais/Aiven. O roteiro de cadastro sem SMTP cobre erros independentes, não comprova envio positivo.
- Testar somente alterações novas e regressões justificadas. Falta de endpoint/dependência é bloqueio documentado, não sucesso simulado.

## Referências e commits

| Marco | Commit |
|---|---|
| Front consolidado | 86505c4 |
| Login/back e front | b2b0bbc / 5c71f8a |
| Cadastro/onboarding/testes | 369c297 / 86837b0 / cd9f24c |
| Perfil/back e front | ef427bd / 3c3eed9 |
| Descoberta / amizades / bloqueios | 6661a0e / 745ca7e / c37b178 |
| Aiven / validate / Resend conciliado | 30012ef / 9a1b9ec / 22877eb |
| Recorte publicado em magaby | 875b46d7c7333e2141c235ca8ca2d8859e647d96 |
| Recorte publicado em madu | b9e0b1fb6383fc9b037ad11cb1daa844768d09d1 |

Recortes publicados têm hashes próprios; não duplicá-los sobre a integração. Proveniência em demo/ORIGEM.md. Credenciais conhecidas do histórico separado de madu aguardam revogação; esse histórico não foi incorporado à integração. Nunca restaurar valores ou reescrever histórico silenciosamente. Antes de publicar esta branch, revisar arquivos e todos os commits alcançáveis; interromper se houver segredo.

[AGENTS.md](../AGENTS.md): regras. [PLANO.md](PLANO.md): prioridades. [PROGRESSO.md](PROGRESSO.md): evidências/decisões. [INTEGRACAO.md](INTEGRACAO.md): contratos atuais nos blocos finais. COMPATIBILIDADE_MADU, PENDENCIAS_MADU e planos antigos são análises históricas: vários impedimentos já foram corrigidos; não repetir auditoria ou tratar listas antigas como estado atual.

## Prompt para o próximo Codex

> Continue o Sender em pedro/integracao. Leia AGENTS.md, docs/CONTINUIDADE.md, o estado vigente do PROGRESSO.md e contratos atuais de INTEGRACAO.md. Preserve o código original da Madu, autoria, estrutura e Java/JS simples para o projeto acadêmico desktop. Próxima prioridade: Conversas básicas entre amigos, texto, histórico persistido e polling, reutilizando interface/classes existentes. HttpSession para identidade/permissões, api.js para HTTP, amizade e bloqueios bilaterais no servidor. Teste apenas o incremento com Spring Boot real, MySQL local e contas fictícias/Mailpit; não use mocks nem repita auditorias/testes aprovados. Não escreva na Aiven nem envie e-mails externos sem autorização. FindLove estático. Faça commits pequenos em português e atualize PROGRESSO.md; não publique nem altere outras branches sem autorização.