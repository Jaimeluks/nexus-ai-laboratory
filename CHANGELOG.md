# Changelog

## v1.3.0
- Novo módulo de relatório técnico exportável em JSON.
- Relatório inclui saúde dos módulos, resultados dos testes, estado do armazenamento e contagens agregadas.
- Privacidade: não exporta conteúdo das notas, mensagens de eventos ou rótulos de tarefas.
- Botão e feedback acessível adicionados ao painel de diagnóstico.
- Módulo incluído no diagnóstico de integridade e no cache PWA.


## v1.2.0
- Console atualizado de forma incremental, evitando reconstruir toda a lista a cada evento; DOM limitado a 100 linhas.
- Histórico visual da calculadora limitado às 50 operações mais recentes.
- Limites explícitos de tamanho de mensagens e histórico no logger e monitor de erros.
- Simulador valida configuração, expõe duração restante e limite máximo; simulação é interrompida ao sair da página para liberar o timer.
- Testes de limites de memória, truncamento, interrupção e conclusão automática do simulador.


## v1.1.0
- Testes automatizados de integração entre armazenamento, registros, backups, tarefas, diagnóstico e serviço local.
- Melhorias semânticas de acessibilidade: regiões de conteúdo nomeadas, estado das telas, anúncio do resultado e barra de progresso acessível.
- Refinamentos móveis: prevenção de rolagem horizontal, controles com alvo mínimo, campos de 16px para evitar zoom automático no iOS e respeito à preferência de movimento reduzido.
- Cache PWA versionado para v1.1.0.
- Nenhum backend, API remota ou modelo de IA foi ativado.


## 1.0.0 — Marco arquitetural e contrato de API
- Especificação OpenAPI 3.1 para endpoints planejados.
- Documentação da arquitetura atual e requisitos de segurança do backend.
- Fronteira de serviços expõe contrato futuro sem realizar chamadas externas.
- Teste para garantir que a aplicação permanece em modo local.
- Inclusão da especificação no cache offline.

# Histórico de versões

## 0.9.0 — Gerenciador de tarefas locais
- Fila sequencial com estados de execução e histórico limitado.
- Cancelamento de tarefas pendentes e limpeza de tarefas concluídas.
- Limites contra acúmulo excessivo de tarefas.
- Integração com o console e testes automáticos.
- Inclusão do módulo no cache offline do PWA.

# Histórico de versões

## 0.8.0 — Aplicativo instalável e modo offline
- Manifesto PWA e ícone vetorial.
- Service Worker com cache versionado dos arquivos essenciais.
- Fallback offline para navegação.
- Remoção de caches antigos na atualização.
- Orientações de instalação e estado de disponibilidade.
- Registro restrito a HTTPS/localhost.

# Histórico de versões

## 0.7.0 — Integridade e segurança local
- Validação de chaves e limites na camada de armazenamento.
- Validador dedicado de backup com identificação e versão do formato.
- Validação de campos, IDs, datas, quantidade e volume de conteúdo.
- Compatibilidade com backups antigos em lista.
- Testes adicionais de segurança e integridade.

# Histórico de versões

## 0.6.0 — Acessibilidade e experiência móvel
- Link para pular ao conteúdo principal.
- Indicação semântica da página ativa e controles de menu expandidos.
- Foco visível e áreas de toque aprimoradas.
- Suporte a áreas seguras de dispositivos móveis.
- Respeito à preferência de redução de movimento do sistema.

## 0.5.0 — Monitoramento e recuperação
- Monitor de erros JavaScript e falhas assíncronas.
- Histórico local em memória limitado a 50 eventos por sessão.
- Painel de falhas com origem, horário e mensagem.
- Limpeza manual do histórico.

## 0.4.0 — Portabilidade e camada de serviços
- Exportação e importação validada de registros JSON.
- Mesclagem não destrutiva e prevenção de IDs duplicados.
- Camada de serviço local preparada para futura API, sem chamadas de rede.

## 0.3.0 — Diagnóstico e estabilidade
- Painel de saúde do NEXUS CORE e testes automáticos.
- Preferências locais de interface.

## 0.2.0 — Arquitetura modular
- Separação do armazenamento, logger e módulos funcionais.
- Parser matemático sem execução dinâmica de JavaScript.

## 0.1.0 — Fundação
- Painel, calculadora, simulador demonstrativo, registros locais e console básico.
