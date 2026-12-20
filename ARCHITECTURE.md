# Arquitetura do NEXUS AI — Laboratory

## Estado atual

O NEXUS é uma aplicação estática executada no navegador. O núcleo, os registros, as preferências e a fila de tarefas são locais. Não existe backend, autenticação, sincronização ou chamada de API nesta versão.

## Camadas

- **Interface:** `index.html`, `styles.css`, `app.js` e `pwa.js`.
- **Core:** armazenamento, validação de backups, logger, monitor de erros, diagnóstico e fronteira de serviços.
- **Módulos:** calculadora, simulador demonstrativo, registros, testes e gerenciador de tarefas.
- **PWA:** manifesto e Service Worker com cache versionado.
- **Contrato futuro:** `api/openapi.yaml`.

## Direção de dados

A interface chama módulos locais. Os módulos usam `NexusStorage` para persistência no navegador. `NexusService` é a fronteira reservada para futura integração; atualmente apenas informa o estado local.

## Regras para um backend futuro

1. O backend deve validar novamente toda entrada; validação no navegador não é uma barreira de segurança suficiente.
2. Segredos e chaves privadas ficam somente no servidor, nunca no JavaScript público.
3. Cada registro deve pertencer ao usuário autenticado e a autorização deve ser verificada em toda operação.
4. Usar HTTPS, tokens de curta duração, rotação e armazenamento seguro de credenciais.
5. Aplicar limites de requisição, tamanho de payload, paginação e proteção contra abuso.
6. Registrar eventos operacionais sem armazenar senhas, tokens ou conteúdo privado desnecessário.
7. Manter migrações e backups testados antes de qualquer alteração destrutiva.
8. Tratar o contrato OpenAPI como uma proposta versionada, revisada antes de implementar endpoints.

## Contrato HTTP

A especificação `api/openapi.yaml` descreve endpoints planejados para saúde do serviço e registros. O domínio `.invalid` é intencionalmente ilustrativo e não é um endpoint funcional.

## Não objetivos desta versão

- Não cria conta ou login.
- Não envia dados para a internet.
- Não conecta IA externa.
- Não habilita sincronização entre dispositivos.
- Não transforma a fila local em processamento remoto.


## Verificações da versão 1.1.0

A versão 1.1.0 adiciona testes de integração executáveis com Node.js sem dependências (`tests/integration.js`) e uma auditoria estática de acessibilidade e responsividade (`tests/audit.js`). A auditoria verifica IDs únicos, associação de labels, regiões semânticas, estado de visibilidade das telas, anúncios de estado, foco visível, breakpoints e alvos de toque. Essas verificações não substituem testes manuais com leitores de tela ou dispositivos físicos.


## Gestão de recursos da versão 1.2.0

O console visual mantém no máximo 100 linhas no DOM e recebe eventos incrementalmente. O histórico da calculadora mantém as 50 operações mais recentes na interface. Logger e monitor de erros limitam cada mensagem a 500 caracteres e seus históricos a 100 e 50 itens, respectivamente. O simulador libera o intervalo ao concluir, interromper ou quando a página sai de primeiro plano por navegação (`pagehide`).


## Relatório técnico da versão 1.3.0

`NexusDiagnosticReport.create()` compõe um resumo local do estado dos módulos, resultados de testes e contagens agregadas. O relatório não serializa registros do usuário, mensagens do logger/monitor de erros nem rótulos de tarefas. A exportação é acionada pelo usuário e gera um arquivo JSON no próprio navegador; nenhum dado é enviado a um servidor.
