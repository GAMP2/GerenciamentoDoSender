# Animações

Propostas iniciais para validar no navegador. Não adicionar efeitos fora do escopo. CSS local do módulo (`transition`, `@keyframes`), JavaScript apenas para aplicar/remover classes e reagir ao estado. Sem biblioteca, AnimationManager, temporizadores dispersos ou abstrações desnecessárias. Prefira opacity/transform. Suporte `prefers-reduced-motion: reduce` mantendo feedback e funcionalidade.

| Módulo/ação | Efeito | Tempo inicial | Disparo |
|---|---|---|---|
| Descobrir avançar/voltar | Deslizar na direção coerente, fade leve | 300ms | Navegação válida |
| Descobrir convite enviado | Confirmação visual conforme frame | 1200ms | Sucesso confirmado |
| Descobrir aguardando | Transição suave para estado de espera | 350ms | Estado pendente confirmado |
| Descobrir vazio | Fade-in | 200ms | Lista realmente esgotada |
| Solicitações aceitar | Confirmação e retirada do card | 250ms | Sucesso confirmado |
| Solicitações recusar/cancelar | Fade-out | 200ms | Sucesso confirmado |
| Solicitações busca/envio | Loading de barrinha / transição de estado | Até resposta / 200ms | Requisição / sucesso |
| Conversas nova mensagem | Fade-in + translateY(6px → 0) | 180ms | Nova mensagem, não histórico |
| Conversas digitando | Três pontos pulsando | 1200ms/ciclo | Estado de digitação ativo |
| Conversas excluir | Fade-out se removida | 150ms | Sucesso confirmado |
| Conversas imagem | Abertura suave | 200ms | Abrir visualizador |
| Conversas status | Transição discreta | 150ms | Mudança real de estado |

Demais telas: apenas hover, foco, feedback de clique, abertura simples de modal e loader quando necessário. FindLove: somente visual estático, sem animar operações reais. Não atrasar navegação artificialmente nem bloquear interações durante animação; se houver transição de saída, concluir por evento ou fallback simples e respeitar movimento reduzido. Indicador de digitação cessa quando o estado termina. Não mostrar sucesso após timeout fixo. Testar repetição rápida e alterações de tema no painel.
