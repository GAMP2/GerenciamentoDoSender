# Plano de implementação

## Estado vigente para transferência — 09/12/2026

Começar por [CONTINUIDADE.md](CONTINUIDADE.md). Este estado prevalece sobre propostas/bloqueios históricos abaixo: branch pedro/integracao, back-end original da Madu evoluído incrementalmente. Login/HttpSession/api.js, cadastro/onboarding verificados por e-mail local, perfis próprio/visitante, interesses por UUID, edição textual, logout, descoberta/busca e ações sociais integrados. Mailpit liberado e validado; Resend principal, sem envio externo homologado. Aiven passou SELECT 1 com TLS REQUIRED e Hibernate validate, sem escrita. REQUIRED não valida certificado; VERIFY_IDENTITY permanece padrão do código e exige truststore.

Próxima prioridade: Conversas básicas entre amigos, texto, histórico persistido e polling simples. Reaproveitar a interface existente e as classes da Madu; testes antigos com adaptadores não comprovam integração real. FindLove estático/inerte. Nenhuma funcionalidade implementada nesta transferência.

## Decisões definitivas para retomada — 08/12/2026

- Madu autorizou alterações incrementais no back-end. Preservar sua estrutura, nomenclatura, organização e código; alterar métodos pontualmente, sem reescritas gerais ou dependências desnecessárias. Java e JavaScript simples, explícitos e compreensíveis para estudantes do SENAI, dentro do escopo acadêmico da professora; criptografia dispensada, sem impor JWT, WebSocket ou Docker.
- Próxima etapa, em nova sessão: criar **pedro/integracao** em worktree separado sob <worktrees>, preservando pedro/frontend e madu. Essa decisão substitui a antiga proposta codex/integracao-senai. Nenhuma branch/worktree foi criada agora.
- Preparar MySQL **local isolado**, usando a estrutura real do banco da equipe e configuração local sem fallback remoto. Não acessar Aiven; credenciais fora do código, Git, logs e relatórios. Preparação/instalação/execução ainda não realizadas.
- Playgrounds, variantes, painéis, fixtures de interface e adaptadores simulados definitivamente descartados; não recriar. Sete exclusões autorizadas de PNGs listadas em LIMPEZA_DEMONSTRATIVOS.md aguardam commit próprio na branch de integração.
- Centralizar comunicação em **src/scripts/api.js** e adotar **HttpSession** para autenticação/identidade no servidor, com permissões básicas. Não inventar endpoints ou sucesso; aproveitar contratos e métodos reais, corrigindo-os incrementalmente.
- Verificação de cadastro, alteração de e-mail e recuperação de senha **exclusivamente por e-mail**, com SMTP e JavaMailSender. Preparar configuração sem credenciais versionadas e validar envio/recebimento e confirmação reais; nenhuma infraestrutura de e-mail foi instalada/configurada agora.
- **SMS e funcionalidades da aba Suporte adiados** para atualização futura. Preservar interfaces existentes, sem simular funcionamento nem confirmar operações não realizadas. Esta decisão prevalece sobre propostas antigas de integração dessas funcionalidades.
- Testes funcionais de integração exclusivamente com back-end real e MySQL local isolado; contas fictícias cadastradas pelos fluxos reais, sessões independentes, requisições/respostas, persistência e permissões entre contas. Falta de endpoint/dependência é bloqueio documentado; seguir tarefas independentes sem inventar resultados.
- FindLove permanece exclusivamente estático e inerte. Mensagens ao usuário naturais e curtas, sem avisos técnicos desnecessários; limitações documentadas, erros reais visíveis e nenhum sucesso artificial.
- Uma única revisão de polimento visual após a integração. Ao estabilizar o código definitivo, elaborar guia de estudo baseado nele para a apresentação da equipe.
- Desenvolvimento interrompido neste ponto por limite de utilização. Nesta etapa apenas registros foram atualizados: sem funcionalidades, código de produção, instalação de serviços, branches, banco, commit ou push. Retomar pela preparação do worktree e ambiente local, aproveitando as análises existentes.

## Histórico das etapas de interface

As etapas abaixo já foram concluídas; não repetir auditorias. Evidências anteriores não comprovam funcionamento com servidor real.

Trabalhar em módulos com commits locais verificáveis. O Pedro supervisiona; o Codex executa. Não esperar aprovação a cada detalhe, mas confirmar branch e piloto, exclusões e mudanças de escopo.

| Ordem | Entrega | Critério de saída | Commit sugerido |
|---|---|---|---|
| 0 | Estado Git, auditoria e acesso Figma | Mudanças preexistentes protegidas; mapa e dependências conferidos | docs: registra auditoria |
| 1 | Base visual + login piloto | Assets reais, layout fiel, tema, formulário e limites verificados; Pedro aprova | refactor: padroniza estilos globais |
| 2 | Autenticação/onboarding | Fluxos, validações e ausência de bypass; contratos pendentes claros | feat: atualiza autenticacao |
| 3 | Perfil | Próprio/visitante, edição, modais, estados de amizade | feat: reformula perfil |
| 4 | Descobrir | Card, navegação, estados e animações | feat: atualiza descoberta |
| 5 | Solicitações | Abas, busca @, estados e animações | feat: implementa solicitacoes |
| 6 | Conversas | Estados, anexos, menus, ícones e animações | feat: reformula conversas |
| 7 | Configurações | Abas, modais, temas e controles de privacidade | feat: implementa configuracoes |
| 8 | Revisão global | Testes de interface e acessibilidade, correções, validação de dependências | fix: corrige inconsistencias |
| 9 | Limpeza | Exclusões aprovadas, painel removível, nenhum resíduo/bypass | chore: remove arquivos obsoletos |

O planejamento de painéis das etapas anteriores foi encerrado. Reaproveitar o código existente; antes de cada commit autorizado, conferir mudanças e testes reais pertinentes. Não fazer push ou merge. Integração com servidor segue as decisões definitivas acima e o plano acadêmico; alterações incrementais no back-end já foram autorizadas pela Madu.

## Ambiente de integração preparado — 09/12/2026

Primeira etapa autorizada e concluída quanto a worktree, fontes originais, MySQL local/JPA, build e contexto. Mailpit e início completo bloqueados por política do Windows; detalhes em PROGRESSO.md e AMBIENTE.md do worktree. Desenvolvimento segue em pedro/integracao; próxima fase api.js/HttpSession aguarda aprovação. Não depender de SQL externo para gerar a estrutura.

## Estado atual — 09/12/2026: incremento 1 concluído

Login real, api.js e HttpSession implementados/verificados em pedro/integracao (b2b0bbc, 5c71f8a, 2e499f8). 57 verificações HTTP reais e formulário no navegador aprovados; contrato/evidências em PROGRESSO.md e AMBIENTE.md do worktree. Cadastro/onboarding/recuperação e próximos módulos aguardam aprovação. Não repetir a preparação/análises anteriores.

## Estado — cadastro/onboarding, 09/12/2026

Incremento autorizado implementado em pedro/integracao (369c297, 86837b0, cd9f24c), com etapas e dados temporários em sessão, JavaMailSender e criação final obrigatoriamente verificada. 71 verificações HTTP na execução final, 53 de regressão de login e navegador aprovados nas operações independentes. Homologação positiva de verificação/criação final bloqueada pelo SMTP ausente; consultar PROGRESSO.md/AMBIENTE.md. Não avançar para perfil ou outros módulos sem aprovação. Sem valores inventados para papel/gênero/idades; SMS/Suporte mantidos e adiados.

## Rodada social em andamento — 09/12/2026

Autorizados sequencialmente Descobrir, busca @, solicitações/amizades, bloqueio/desbloqueio e sincronização do perfil visitante. Incrementos 1 e 2 concluídos em 6661a0e e 745ca7e; terceiro incremento concluído e validado; hashes finais em PROGRESSO.md. Sem aprovação entre esses passos, sem push ou alterações nas branches originais. Detalhes, testes reais e conclusão em PROGRESSO.md; não avançar para Conversas/upload/recuperação/complementares. SMTP/Mailpit intocados.

## Banco principal preparado — 09/12/2026

Aiven passa a ser o destino principal planejado, com MYSQL_URL/MYSQL_USER/MYSQL_PASSWORD externos, TLS VERIFY_IDENTITY e CA em truststore privado; configuração preparada sem conexão remota. .env nativo sem Profiles/dependências novas, compatível com variáveis de ambiente do Azure. MySQL local isolado permanece obrigatório para testes automatizados e a rodada de integração. Guias/tarefas atualizados; execução remota depende de nova autorização e credenciais/certificado preenchidos fora do chat/Git. SMTP/Mailpit inalterados.
