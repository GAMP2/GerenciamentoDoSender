# Front-end e reciclagem

## Leitura atual

Sete módulos desktop aprovados. Estado real em [CONTINUIDADE.md](CONTINUIDADE.md). Inventário abaixo histórico: Sobre-meu-amigo removido; visitante usa tela-inicial.html com ID. Não recriar páginas/painéis antigos. Conversas tem interface pronta, ainda sem integração real completa.

**Atualização de estratégia:** fase isolada encerrada. Painéis/adaptadores/fixtures demonstrativos e sete PNGs exclusivos desses adaptadores foram removidos com autorização; ver LIMPEZA_DEMONSTRATIVOS.md. Inventários/propostas antigos abaixo são históricos e não autorizam recriar simulações. Produção, documentação e demais assets necessários foram preservados. Integração e testes seguem PLANO.md/TESTES.md, com back-end real e MySQL isolado.

Base auditada: `GerenciamentoDoSender(2).zip`. Contém `index.html`, 20 arquivos em `src/pages/` (19 HTML + `Sobre-meu-amigo`), `src/scripts/{autenticacao,interesses,tema}.js` e `src/styles/{global,style}.css`. Não assuma que o repositório vivo esteja idêntico ao ZIP.

## Destino preliminar (validar dependências antes de alterar)
| Arquivo atual | Estratégia |
|---|---|
| index.html | Adaptar login |
| cadastro.html, codigo-email_cadastro.html, codigo-sms_cadastro.html | Adaptar cadastro e verificação; reutilizar layout de código |
| esqueci-senha.html, codigo-email.html, codigo-sms.html, nova-senha.html, senha-alterada.html | Adaptar recuperação |
| paracomecar.html, faltapouco.html, interesses.html, bemvindo.html | Adaptar onboarding e loader |
| tela-inicial.html | Reformular perfil próprio |
| editar-perfil.html | Reformular edição |
| Sobre-meu-amigo | Renomear para HTML válido e adaptar perfil visitante |
| match.html | Reformular como descoberta Friendship; FindLove apenas visual |
| convite-match.html, esperando-match.html | Consolidar como estados; candidatos a exclusão após aprovação |
| busca-amigos.html | Reformular busca @ e solicitações; decidir se abas ou página separada |
| mensagens.html | Reformular conversas |
| configurações | Criar página faltante; abas e modais, não um HTML por frame |
| global.css | Preservar tokens úteis e expandir |
| style.css | Reescrever partes incompatíveis do layout antigo |
| autenticacao.js | Preservar validações; retirar código provisório de produção |
| interesses.js | Reaproveitar seleção até cinco, contador, pesquisa; proteger elementos ausentes e reutilizar em edição |
| tema.js | Reaproveitar `data-tema`, preferência local e tema do sistema; aplicar globalmente |

## Problemas concretos a conferir
- `cadastro.html` referencia `index.html` relativo à pasta errada; corrigir todos os caminhos, inclusive CSS inexistente e diferenças de caixa.
- `autenticacao.js` aceita `123456` como verificação provisória e redireciona sem servidor em vários formulários. Remover bypass; validação de formato no front, verificação real no servidor. Preservar `setCustomValidity`, `aria-controls`, `aria-pressed`, IDs e names úteis.
- Conferir `data-destino` e onboarding: cadastro → email → SMS → Para começar → Falta pouco → Interesses → Bem-vindo → perfil; cada transição dependente de servidor só após sucesso real (ou teste isolado).
- `match.html` usa `title` para conteúdo visível; corrigir semântica e HTML inválido.
- `style.css` segue layout antigo mobile com largura inicial limitada; reconstruir desktop com flex/grid, sem posicionamento absoluto generalizado.
- Tema atual usa emojis no botão; usar ícones de referência. Verificar tema em todas as telas, sem duplicar HTML.
- Fotografias encapsuladas em SVG: verificar tamanho e conteúdo, preferir raster apropriado, manter vetores para ícones. Não apagar assets ainda referenciados.

## Organização sugerida
Manter diretórios existentes. `global.css` para tokens/reset/tema; `style.css` para estrutura compartilhada; CSS por módulo apenas quando necessário (`autenticacao.css`, `perfil.css`, `descobrir.css`, `solicitacoes.css`, `conversas.css`, `configuracoes.css`). Scripts por módulo quando houver interações. Não criar arquivo vazio só para cumprir a lista. API simples apenas quando contrato definido; sem dependência de `tests/`. Use classes de estado, `hidden`, atributos ARIA e funções claras.

## Reciclagem

Conteúdo dinâmico (perfil, foto, banner, capa e destaques) deve vir de dados recebidos, com estados ausentes. Molduras, fundos, gradientes, bordas, círculos e arredondamentos pertencem ao HTML/CSS; imagens fornecem só o conteúdo e usam object-fit no contêiner. Preserve os File originais separados das URLs de prévia. Fotografias/dados demonstrativos e respostas simuladas ficam exclusivamente em tests/. Novos recursos em src/assets/images devem ser elementos permanentes de interface ou placeholders genéricos. Não extrair fotos já emolduradas para produção. Transferências/exclusões de legados versionados exigem aprovação após revisão de dependências.
Para cada módulo, inventarie arquivos e referências (HTML/CSS/JS/links/assets), classifique preservar/adaptar/reescrever/consolidar/excluir, implemente a versão nova, atualize referências e teste. Apresente candidatos a exclusão em lote para aprovação. Não crie versões `-novo`, `-final`, `-backup`. Git é o histórico. Mantenha uma única versão da interface; não imponha quantidade rígida de HTMLs (estimativa anterior 18–19, não obrigação). Não remova funcionalidades úteis apenas por não aparecerem em um frame; registre divergências.
