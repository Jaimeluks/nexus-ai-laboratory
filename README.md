# NEXUS AI — Laboratory
**Versão 1.3.0** · Aplicação web local, modular e experimental.

## Novidades da versão 1.3.0
- Exportação de relatório técnico JSON com saúde dos módulos, testes, disponibilidade de armazenamento e contagens agregadas de erros, eventos e tarefas.
- Relatório não inclui títulos/conteúdos das notas, mensagens de eventos ou nomes de tarefas.

## Recursos de desempenho da versão 1.2.0
- Console incremental com limite de 100 linhas no DOM e histórico da calculadora limitado a 50 operações.
- Logger e monitor de erros limitam tamanho de mensagens e histórico.
- Simulador valida configurações, expõe o tempo restante e encerra seu timer ao sair da página.
- Testes de limites de memória, truncamento e ciclo de vida do simulador.

## Recursos de estabilidade e acessibilidade da versão 1.1.0
- Testes de integração entre armazenamento, registros, backups, fila de tarefas, diagnóstico e serviço local.
- Auditoria estática de acessibilidade e layout móvel.
- Regiões de conteúdo nomeadas, estado das telas anunciado e barra de progresso com semântica acessível.
- Melhorias para iPhone: alvos de toque de 44px, campos de 16px para evitar zoom automático, safe areas e prevenção de rolagem horizontal.
- Correção na validação de identificadores de registros importados: o padrão agora bloqueia caracteres de controle sem rejeitar IDs normais com hífen.
- Cache PWA atualizado para v1.1.0.

## Recursos preservados
- Calculadora local com parser próprio, sem `eval` ou `Function`.
- Simulador demonstrativo, sem medição de hardware real.
- Registros locais, exportação/importação JSON e backups validados.
- Armazenamento com validação, limite de tamanho e migração de dados antigos.
- Diagnóstico, testes internos, logger e monitor de erros por sessão.
- Gerenciador de tarefas sequencial, com limite de pendências e cancelamento.
- PWA com cache versionado e fallback offline em contexto seguro.
- Contrato OpenAPI 3.1 documentado para um backend futuro, ainda não implementado.

## Estrutura
```text
nexus-ai/
├── index.html, styles.css, app.js
├── manifest.webmanifest, service-worker.js, pwa.js
├── api/openapi.yaml
├── docs/ARCHITECTURE.md
├── assets/nexus-icon.svg
├── src/core/ (inclui relatório técnico exportável)
├── src/modules/
└── tests/ (integration.js, audit.js)
```

## Como abrir
Extraia a pasta e abra `index.html` para uso básico. O Service Worker e a instalação PWA exigem HTTPS ou localhost. Em iPhone/iPad, use Safari → Compartilhar → Adicionar à Tela de Início depois de hospedar em HTTPS.

## Como testar no computador
Requer Node.js, sem dependências externas. A suíte inclui 17 testes de integração e 15 verificações estáticas de acessibilidade, responsividade e recursos:
```bash
node tests/integration.js
node tests/audit.js
```
Também é possível abrir **Console e diagnóstico** dentro do app e executar os testes internos.

## Limitações atuais
- Nenhum backend ou endpoint de API está ativo.
- Nenhum modelo de IA está conectado.
- Dados permanecem no navegador e não sincronizam entre dispositivos.
- O simulador é ilustrativo; não mede CPU, GPU, temperatura, bateria ou FPS reais.
- Os testes móveis desta versão são estáticos e automatizados; não substituem testes manuais em aparelhos e navegadores reais.

## Segurança e dados
Nunca coloque chaves privadas de API em HTML, `app.js` ou arquivos públicos. Exportações contêm dados locais do usuário; guarde os arquivos JSON com cuidado. O monitor de erros mantém até 50 eventos apenas durante a sessão e não os envia para servidores.

## API futura
A pasta `api/` contém apenas uma especificação OpenAPI planejada. O `NexusService` continua em modo local e não realiza chamadas de rede. A criação de backend, autenticação e banco remoto ficará para uma etapa futura, com planejamento e aprovação explícita.
