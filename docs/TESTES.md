# Testes — estratégia definitiva

## Evidências atuais e execução portátil

Nenhum teste funcional repetido nesta transferência. Login: 57 iniciais/53 de regressão; cadastro: 71 independentes mais e-mail/persistência/autologin positivos no navegador; perfil: 51; social: 27 + 74 + 87 = 188. Conciliação: compilação, dois testes Java locais e cadastro/verificação via Mailpit aprovados. Aiven: somente SELECT 1/TLS e Hibernate validate, sem escrita.

Servidor atual: scripts/servidor-frontend.cjs, não tests/servidor-local.cjs. Tarefas em [AMBIENTE.md](../AMBIENTE.md), contas em [CONTINUIDADE.md](CONTINUIDADE.md). Não copiar .local da máquina anterior. Cadastrar contas fictícias pelo fluxo real; scripts exigem essas contas persistidas. Evidências de adaptadores abaixo são históricas.

Fase de painéis isolados encerrada. Não criar playgrounds, mocks, fixtures de interface ou adaptadores simulados. Recursos removidos e preservados constam em LIMPEZA_DEMONSTRATIVOS.md. Relatórios antigos conservam evidência histórica, sem comprovar funcionamento real com servidor. Links antigos para painéis foram desativados pela limpeza.

## Validação a partir da integração
- Back-end real em ambiente aprovado e MySQL local isolado, com estrutura real e configuração sem fallback remoto. Nunca acessar Aiven para testes.
- Contas fictícias A/B/C cadastradas pelo fluxo real. Sessões separadas; não injetar identidade ou confirmar operações pelo console/adaptador.
- Conferir request/response, IDs, persistência após nova leitura/recarregamento, permissões e interações entre contas. Imagens devem percorrer upload real e devolver URL persistida.
- Testar um incremento por vez: cadastro/login/sessão, perfil/upload, interesses/feed/busca, amizades/bloqueios, chat e configurações. Sem regressões/auditorias integrais redundantes.
- Sem endpoint ou dependência, registrar como **bloqueado**, informar motivo e continuar trabalho independente. Ausência de confirmação não é sucesso. Não substituir o serviço por simulação.
- Preservar testes automatizados úteis e aproveitar as dependências existentes. Não introduzir frameworks/abstrações para substituir uma lacuna do servidor. Madu já autorizou alterações incrementais no back-end, preservando sua estrutura e estilo.
- FindLove deve permanecer estático, sem chamadas de relacionamento.

## Infraestrutura e registro

tests/servidor-local.cjs foi preservado apenas como servidor estático de loopback, sem injeção de scripts ou rotas de cenário. Não cria respostas de negócio, usuários ou dados. Só deverá ser iniciado quando necessário à etapa autorizada; ele sozinho não permite homologação funcional.

Checks de sintaxe/referências/dependências podem verificar a limpeza, mas não comprovam funcionamento com servidor. Registrar brevemente arquivos/commit, ambiente, ação real, resultado observado, persistência e bloqueios, sem credenciais. Polimentos estéticos ficam para uma revisão final única. Nenhum banco/servidor de back-end foi executado durante esta limpeza.

## Retomada definida — 08/12/2026

Preparar a futura pedro/integracao em worktree separado e o MySQL local isolado, sem executar nada nesta etapa. Testar api.js/HttpSession, verificação de cadastro, alteração de e-mail e recuperação de senha com envio/recebimento real por SMTP/JavaMailSender; segredos fora de logs e Git. SMS e aba Suporte adiados: preservar interfaces, sem simulação. Nenhum teste funcional executado nesta atualização documental. Guia de estudo somente com o código definitivo; uma revisão visual após a integração.

## Ambiente de integração preparado — 09/12/2026

DemoApplicationTests.contextLoads executado com MySQL local sender_testes: 1 teste, zero falhas/erros; build e inicialização JPA aprovados. Nenhum endpoint de negócio/fluxo funcional testado. Não confundir contexto com comprovação de integração. Mailpit/SMTP e tarefa de início completo não validados por bloqueio do Windows. Evidências em PROGRESSO.md/AMBIENTE.md da integração.

## Login real — 09/12/2026

scripts/testar-login.cjs (tarefa Sender: testar login real) executou 57 verificações HTTP com Spring Boot/MySQL locais e duas contas criadas pelo endpoint real, sem mocks. Confirmados login, erros, sessão/logout, CORS, cookies, renovação/invalidação e isolamento; duas contas persistidas conferidas no MySQL sem ler senha. Formulário real testado em 127.0.0.1 e localhost. ContextLoads não é evidência deste incremento. Senhas das contas são fictícias, arquivo de apoio apenas em .local ignorado. Não repetir auditorias anteriores. Expiração de 30 minutos não aguardada; demais módulos/rotas legadas não homologados.

## Cadastro/onboarding — evidências de 09/12/2026

Tarefa Sender: testar cadastro sem SMTP (scripts/testar-cadastro.cjs) usa Spring Boot/MySQL reais: 73 verificações na primeira execução com seed original do catálogo, 71 na final. Coleta/validações/duplicidades/rascunhos/UUIDs e recusas de conclusão sem e-mail confirmados; SMTP retornou 503 real. SQL verificou zero contas pendentes persistidas e 13 interesses reais. Navegador confirmou erro de envio/reenvio, senha não restaurada e bloqueio de salto para interesses/conclusão. Teste de login atualizado para contas reais existentes: 53 verificações aprovadas, sem criação por atalho.

Sem prova positiva de recebimento/código/expiração/consumo ou criação final e vínculo usuário-interesses, pois SMTP está indisponível. Não ler/manipular código no servidor/SQL para fazer passar. Sem contas existentes, duplicidades são bloqueadas no roteiro e as operações independentes continuam. Nenhum mock/fixture/adaptador/playground novo, nem tentativa de contornar o Mailpit.
