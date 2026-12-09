# Execução do front-end

Entrega baseada em origin/magaby (826b603), com index.html e src/ provenientes de pedro/integracao (3c3eed9). Histórico e documentação da equipe preservados. Nenhum back-end, teste demonstrativo ou configuração pessoal foi incorporado.

Sirva a raiz do repositório por HTTP em http://127.0.0.1:4173 ou http://localhost:4173. Use um servidor estático de sua preferência, mantendo essa porta. Abrir index.html por file:// não executa a integração corretamente. Não é necessário build, framework ou dependência do front-end.

Inicie também o back-end entregue à Madu na porta 8080, no mesmo hostname. src/scripts/api.js concentra as requisições com o cookie HttpSession. O CORS da API permite essas duas origens locais. As instruções do back-end estão em demo/EXECUCAO.md na entrega correspondente. Para criar contas, o SMTP local também precisa estar ativo; a verificação de e-mail é obrigatória. Utilize exclusivamente contas fictícias e MySQL local isolado.

Conectados ao servidor real: login/sessão, cadastro e onboarding por e-mail, perfil próprio/visitante, interesses compartilhados por UUID, edição textual do perfil e logout em Configurações. Ações sociais, conversas, upload e demais configurações ainda aguardam integração; não considerar a interface como prova de operação real. FindLove é exclusivamente estático e inerte. Os roteiros e ferramentas de integração permanecem no ambiente do Pedro.
