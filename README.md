# Hacker Ranges (Windows + Gemini CLI)

Automação do curso Hacker Ranges usando Gemini CLI, Chrome DevTools MCP e prompts personalizados.

## Índice

- [Visão Geral](#visão-geral)
- [Pré-requisitos](#pré-requisitos)
- [Configuração do MCP](#configuração-do-mcp)
- [Execução](#execução)
- [Validação e Troubleshooting](#validação-e-troubleshooting)

## Visão Geral

- Conectar o Gemini CLI ao navegador via protocolo Chrome DevTools.
- Executar o script `console.js` para acompanhar os cursos do Hacker Ranges.
- Orquestrar as ações com prompts salvos em `prompts.txt`.

## Pré-requisitos

- **Node.js**: Instalado e acessível no terminal (comando `npx` deve funcionar).
- **Gemini CLI**: Instalada e configurada no seu ambiente Windows.
- **Google Chrome**: Instalado.

## Configuração do MCP

### 1. Iniciar o Chrome com Debugging Remoto

Para que o Gemini possa controlar o navegador, o Chrome deve ser iniciado com uma porta de depuração remota aberta (9222).

Execute o seguinte comando no **PowerShell**:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-address=0.0.0.0 `
  --remote-debugging-port=9222 `
  --user-data-dir="$env:TEMP\chrome-temp" `
  --no-first-run `
  --no-default-browser-check `
  --disable-extensions
```

> **Nota:** Isso abrirá uma nova janela do Chrome usando um perfil temporário. Mantenha esta janela aberta durante todo o processo. Se preferir, adicione `--incognito` para abrir em modo anônimo.

### 2. Adicionar o servidor MCP no Gemini

No seu terminal (PowerShell ou CMD), registre o servidor MCP do Chrome DevTools:

```powershell
gemini mcp add chrome-devtools npx chrome-devtools-mcp@latest
```

### 3. Ajustar o `config.toml` (Importante para Windows)

Localize o arquivo de configuração do Gemini. No Windows, ele geralmente fica em:
`%UserProfile%\.gemini\config.toml` (ex: `C:\Users\SeuUsuario\.gemini\config.toml`).

Abra-o em um editor de texto e certifique-se de que a configuração do servidor `chrome-devtools` use `npx.cmd` em vez de apenas `npx`, para garantir a execução correta no Windows:

```toml
[mcp_servers.chrome-devtools]
command = "npx.cmd"
args = ["chrome-devtools-mcp@latest", "--browserUrl", "http://localhost:9222"]
```

## Execução

1. **Chrome:** Certifique-se de que o Chrome está aberto (iniciado pelo passo 1) e logado no Hacker Ranges (se necessário).
2. **DevTools:** Na página do curso, pressione `F12` para abrir o DevTools.
3. **Console Script:**
   - Copie todo o conteúdo do arquivo `console.js` deste repositório.
   - Cole no painel **Console** do DevTools e pressione `Enter`.
   - Isso iniciará o observador (`courseAutoObserver`).
4. **Verificar MCP:**
   No terminal do Windows, execute:
   ```powershell
   gemini mcp list
   ```
   O status de `chrome-devtools` deve ser `available`.
5. **Iniciar Automação:**
   Inicie o chat conectando ao MCP:
   ```powershell
   gemini chat --mcp chrome-devtools
   ```
6. **Enviar Prompt:**
   Copie o texto de `prompts.txt` e envie para o Gemini.
   > Ex: "Eu quero que a cada 10 segundos vc veja se nesta pagina tem perguntas..."

7. **Parar:**
   Para parar o script no navegador, execute no Console do DevTools:
   ```javascript
   courseAutoObserver.disconnect()
   ```

## Validação e Troubleshooting

- **Teste de Conexão:** Abra `http://localhost:9222/json/version` em uma nova aba. Se aparecer um JSON com `webSocketDebuggerUrl`, a porta está correta.
- **Erro "Unreachable" no MCP:**
  - Verifique se o Chrome realmente está rodando na porta 9222.
  - Verifique se usou `npx.cmd` no `config.toml`.
  - Tente reiniciar o Gemini CLI.
- **Chrome não abre:** Verifique o caminho em "C:\Program Files\..." no comando do passo 1. Se instalou em outro local (ex: AppData), ajuste o caminho.
