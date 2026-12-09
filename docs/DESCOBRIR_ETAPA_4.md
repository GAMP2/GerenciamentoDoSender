# Descobrir — etapa 4 (08/12/2026)

> Registro histórico da fase isolada encerrada. Painéis/adaptadores/fixtures citados foram removidos com autorização; os links antigos não estão ativos. Evidências anteriores são preservadas, sem comprovar servidor real. Estratégia atual em TESTES.md; inventário em LIMPEZA_DEMONSTRATIVOS.md.

Retomada explicitamente autorizada em pedro/frontend, base 614dac2. Correção de componentes dinâmicos verificada e registrada em fcf1ff2 antes de Descobrir. A exclusão preexistente de olho.svg foi preservada fora dos commits. Sem alterações no back-end, Figma, dependências ou outras branches; sem push/merge.

## Implementação

match.html reformulada com HTML semântico, estilos globais/perfil reaproveitados, descobrir.css e descobrir.js nativos. Card único para normal, confirmação enviada, pendente e vazio; carregamento/erro separados. Navegação anterior/próximo depende de disponibilidade recebida e de resposta externa. Estado de amizade não vem do índice. Link de visitante usa ID codificado, sem transportar dados de perfil. Texto de usuário renderizado como texto. Controles nativos com foco visível e status acessível.

Foto substituível com object-fit e fallback. Bordas, gradientes, fundo, círculo da confirmação e recortes em CSS, sem exportar fotografia emoldurada. Ícones, três camadas originais da mão e fonte BBH Bartle/licença locais; fontes e navegação anteriores reaproveitadas. Metadados do gradiente angular original consultados para o círculo, incluindo rotação, e reproduzidos em CSS. Interesses com chips/ícones originais e cores de tema. Nenhuma foto ou nome fictício novo fixado em produção.

Confirmação visual de 1200ms exclusivamente após resposta confirmada, depois pendência; anterior/próximo 300ms, espera 350ms e vazio 200ms. Sem bloqueio por animação. Movimento reduzido elimina efeitos e preserva estado. Trocar de modo invalida resposta antiga e resolve confirmação já recebida como pendente. FindLove é estático: placeholders genéricos, controles inertes e nenhuma entrada de pessoas Friendship. Perfis de demonstração apenas em tests/.

convite-match.html e esperando-match.html preservados como redirecionamentos para a única interface; não são versões duplicadas. Seus dados demonstrativos foram retirados do HTML, sem excluir arquivos/assets. Assets legados ficam para transferência aprovada; dependências de Solicitações/Conversas não foram alteradas.

## Referências Figma consultadas

MCP somente leitura com figma-design-to-code: Friendship normal 2028:1261 e 2028:1315; enviado 2030:1051 e 2030:1236; pendente 2030:1119 e 2030:1303; vazio 2030:1179 e 2030:1363. FindLove normal 2033:1261 e 2033:1608. Contextos com screenshots; sem revisitar piloto já aprovado. Geometria conferida em 1440×900: moldura x312/y104, 1036×752. FindLove sem fotografia/dados do frame em produção, conforme limite de demonstração e regra de dados fictícios somente em tests/.

## Verificações executadas

- node --check em descobrir.js, adaptador-descobrir.js e servidor-local.cjs; git diff --check aprovado. Referências locais e tamanhos dos recursos conferidos antes do commit.
- Navegador integrado: seis estados × dois temas em 1440×900, sem overflow ou imagens quebradas. Comparação visual normal/enviado/pendente/vazio com referências; ícones locais com dimensões naturais 73×73, 87×87, check 84×84, navegação 22×22. Camadas da mão com caixa transformada correspondente à referência. Foto/retato e gradientes sem composição fixa de dados.
- 1024 e 390 × dois temas × normal/pendente/vazio = 12 verificações adicionais sem overflow. Reorganização estreita não é design mobile oficial.
- Imagens panorâmica, retrato, quadrada e ausente em Descobrir: moldura permaneceu 1036×752; fit cover e fallback corretos. Regressão do perfil visual com as três proporções: foto 104×104, capa 96×96, destaques 100×100 e recortes preservados. Edição/gestão e File original já verificados no commit fcf1ff2.
- Painel com 15 asserções de lógica/geometria aprovado: limites de anterior, envio, espera/repetição, erro preservando dados, FindLove limpa/rejeita dados e fica inerte, callback antigo/ID divergente ignorado, sucesso só confirmado, pendente, texto seguro, vazio explícito, overflow e object-fit.
- Ações reais do DOM contra adaptador: próximo/anterior, estados individuais por perfil, classes de direção, esgotamento explícito, envio esperando resposta manual, erro preservando perfil, reenvio e sucesso; animação computada de 1.2s, transição final para pendente. Link de visitante com ID correto. Produção sem adaptador não inventa perfis nem sucesso após tentar novamente.
- Movimento reduzido emulado SOMENTE em tests/: sinal JS e regras reais do @media aplicadas pelo adaptador. Encontrado e corrigido conflito de especificidade; reteste mostrou animation-name none em 1440 e 390, inclusive navegação, e confirmação diretamente pendente. Preferência real do sistema operacional não foi alterada/homologada.
- Troca de modo durante confirmação voltou a pendente sem efeito preso. Rotas antigas aguardadas até URL final match.html. Teclado Tab/Shift+Tab/Enter, foco com contorno 3px, modos e tentativa de recarga exercitados. FindLove com controles desabilitados e navegação inert conferidos pela árvore acessível. Console sem erros/warnings. Viewport temporário restaurado; painel altera apenas atributo de tema da página, sem persistir preferência.

## Limites e entrega

API/servidor, seleção real de pessoas, envio real de convites e leitura de perfil pelo ID ainda dependem de contrato/autenticação; upload/seletor nativo e outros navegadores não homologados. Não foram implementadas Configurações/Solicitações/Conversas nesta etapa. Legados desses módulos ainda contêm demonstrações e aguardam suas etapas/limpeza autorizada. Proposta de transferência de recursos está em PROGRESSO.md, sem remoções.

Painel: http://127.0.0.1:4173/tests/descobrir.html, servidor node tests/servidor-local.cjs. Cenários injetam adaptador nas mesmas páginas de produção; aplicação não depende de tests/. Painel geral recebeu link. docs/, tests/ e AGENTS.md continuam fora dos commits, conforme instrução do Pedro.

Solicitações só deve começar após aprovação do Pedro. Commit local de Descobrir: ff93a27 — feat: implementa descoberta de amigos. Correção anterior: fcf1ff2.
