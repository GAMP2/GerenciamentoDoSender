# Etapa 2 — autenticação e configuração inicial do perfil

> Registro histórico da fase isolada encerrada. Painéis/adaptadores/fixtures citados foram removidos com autorização; os links antigos não estão ativos. Evidências anteriores são preservadas, sem comprovar servidor real. Estratégia atual em TESTES.md; inventário em LIMPEZA_DEMONSTRATIVOS.md.

Data: 07/12/2026. Branch: pedro/frontend. Início em 157e129 com árvore limpa, sem alterações preexistentes. Piloto visual aprovado pelo Pedro. Escopo limitado a autenticação, recuperação e onboarding; perfil completo e demais módulos não implementados.

## Implementação

- Reutilizadas as 12 páginas existentes: cadastro; verificações email/SMS de cadastro e recuperação; identificação de recuperação; nova senha; confirmação; Para começar; Falta pouco; interesses; bem-vindo.
- Base visual do piloto generalizada por .pagina-autenticacao e .painel-autenticacao, preservando classes úteis e o login aprovado. Fontes locais e ícone original de senha reutilizados. CSS compartilhado de formulário, campos, seis dígitos, rótulos, erros, links, estados e loader.
- Consultados contextos e screenshots Figma de 2006:88, 2006:109, 2006:121, 2006:145, 2006:169, 2006:191, 2009:310, 2009:331, 2009:165 e 2009:301. Componentes nativos HTML/CSS/JS; nenhum React/Tailwind, framework, pacote ou build introduzido.
- Treze ícones vetoriais de interesses exportados individualmente dos nós originais, salvos como interesse-*.svg e conferidos no navegador. Exportações têm dimensões inteiras arredondadas pelo Figma; mantidas as dimensões intrínsecas dos SVGs. Nenhum screenshot usado como interface.
- Preservados IDs/names úteis, required, autocomplete, mínimo preexistente de oito caracteres e confirmação de senha. Telefone com DDD e identificador email/telefone; nome/nickname não aceitam apenas espaços; nascimento futuro bloqueado sem inventar idade mínima.
- Verificação adicional encontrou diferença de validação nativa em preenchimento programático: minlength sozinho não bloqueava o botão. O mínimo preexistente também é validado por setCustomValidity no cadastro/nova senha. Retestes isolados: senha curta bloqueia, senha longa correspondente habilita; login não recebeu mínimo novo.
- Seis campos de dígitos com teclado numérico, entrada em bloco/autofill, colagem e navegação por setas/Backspace; codigo permanece como valor agregado para futura integração. Validação somente de formato.
- Código fixo 123456, instruções de demonstração, redirecionamentos locais após submit e scripts inline de onboarding removidos da produção. Nenhum código alternativo concede acesso ou confirma verificação.
- Produção não envia pedidos de conta nem navega após validação. Informa serviço indisponível. Verificação real, expiração, autenticação, salvamento e sucesso aguardam servidor. data-destino mantém destinos editoriais sem executar transições em produção.
- mostrarEstadoAutenticacao apenas renderiza feedback/aria-busy e habilitação. iniciarEsperaReenvio só é chamado pelos testes enquanto não houver confirmação de envio real; nenhum prazo fixo é disparado em produção.
- interesses.js reutiliza seleção, contador e filtro, com proteção de elementos ausentes, pesquisa sem acentos, resultado vazio, ARIA e limite de cinco. Não foi inventado mínimo obrigatório de interesses.
- Suporte não possui canal aprovado: botão informa indisponibilidade, sem inventar endereço ou ação remota. Caminhos de volta ao login corrigidos.

## Testes executados

Navegador integrado, servidor local Node em 127.0.0.1:4173, sem serviços reais de conta. Testes manuais assistidos; não há suíte Playwright instalada no repositório.

| Área | Evidência e resultado |
|---|---|
| Fidelidade desktop | Screenshots completos comparados a Figma para cadastro, recuperação, nova senha, onboarding, interesses, conclusão simulada e loader simulado |
| Medidas | Cadastro 740×635 em x630/y132,5; identificação 740×443 em x630/y228,5; nova senha 740×569 em x630/y165,5; Para começar 740×643 em x630/y128,5; Falta pouco 740×567 em x630/y166,5; interesses 740×678 em x630/y111; login permanece 740×572 em x630/y164 |
| Responsividade | 12 telas × 5 viewports (1440×900, 1366×768, 1920×1080, 1024×768, 390×844): 60 verificações sem overflow horizontal, painel fora da janela ou imagens ausentes; screenshot da tela menor de interesses revisado |
| Tema | 12 telas × 2 preferências: 24 verificações; painel branco/texto escuro conforme referências; preferência anterior restaurada |
| Cadastro | Telefone inválido, senha curta/divergente bloqueiam envio; campos válidos habilitam; olhos independentes; submit de produção permanece em cadastro com aviso |
| OTP | Cinco dígitos bloqueiam, seis habilitam; entrada em bloco/colagem e Backspace exercitados; letras não habilitam; código numérico em produção não navega nem autentica; reenvio real informa indisponibilidade |
| Recuperação | Fluxos simulados de email e telefone percorrem código → nova senha → confirmação; divergência bloqueia; produção não muda senha nem avança |
| Onboarding | Cadastro simulado → email → SMS → Para começar → Falta pouco → interesses → loader; SMS não pula mais onboarding; data futura bloqueia e data válida habilita |
| Interesses | Sexto interesse bloqueado com feedback; deseleção libera escolha; busca musica encontra Música, busca sem resultado mostra vazio; produção não prepara feed fictício |
| Estados isolados | Carregamento bloqueia submit; erros genérico, código incorreto e expirado aparecem sem navegar; liberação de prazo habilita reenvio, reenvio simulado inicia 30s; sucesso manual retoma fluxo; loader 40% e conclusão 100% apenas em testes |
| Regressão login | Layout original conservado; alternância por Espaço e envio por Enter continuam com feedback sem autenticação fictícia |
| Console | Rodada final em abas diretas de produção e cenários sem erros/warnings |
| Inspeção estática | 13 documentos incluindo login: referências locais e data-destino existentes, IDs sem duplicação; nenhuma URL temporária, importação de tests/ ou código fixo; node --check nos três scripts de produção e nos dois scripts de teste; git diff --check |

## Painel isolado e limites

tests/autenticacao.html abre cenários sobre o HTML real das páginas. O servidor de testes injeta apenas em /tests/cenarios/ um adaptador local explicitamente identificado, sem rede ou dados reais. A produção não lê flags de teste nem importa esse adaptador. O painel reaproveita os scripts/CSS/assets reais; não duplica a aplicação.

O painel inicialmente usava iframe e a automação do navegador registrou erro de MutationObserver ao trocar o documento interno. O painel foi ajustado para cenários em página inteira com controles de resposta locais. Fluxos/estados foram revalidados e o erro não reapareceu na rodada final. Nenhum código de produção usa MutationObserver.

Diferenças deliberadas: select e date são controles nativos acessíveis no lugar de placeholders desenhados; data usa calendário/formato do navegador e o placeholder do nome completo foi corrigido. Sem confirmação do servidor, senha-alterada.html mostra “Confirmação pendente” e bemvindo.html não afirma criação de feed nem exibe progresso fictício. As mensagens de sucesso e o loader do Figma são demonstrados somente nos cenários isolados. Não há variante escura específica de autenticação no mapa; preservado o painel branco, como no piloto.

Não testados: autenticação real, autorização de acesso às rotas, sessão, emissão/expiração de OTP real, reenvio real/rate limit, persistência, unicidade de conta/nickname, privacidade, uploads ou preparação de feed no servidor; múltiplos navegadores, leitor de tela e autofill por gerenciador real. Entrada em bloco de código foi exercitada, mas não equivale a recebimento SMS pelo sistema. Não foi aguardada a contagem inteira de 30s: a habilitação foi testada por resposta de prazo no painel isolado. Validação local não é segurança. Não há animações novas; movimento reduzido não foi emulado separadamente.

Documentação e painel seguem ignorados localmente pelo Git. Nenhum arquivo existente excluído, nenhuma alteração no Figma e nenhum push. Commits locais concluídos: a2e3ce2 — feat: atualiza autenticacao e recuperacao (11 arquivos); af4dca3 — feat: atualiza configuracao inicial do perfil (18 arquivos, incluindo os 13 SVGs). PROGRESSO.md atualizado localmente. Árvore Git limpa após conferência final.
