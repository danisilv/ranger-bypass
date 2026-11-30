# Hacker Ranges (Windows + agy)

Automação do curso Hacker Ranges usando o `agy` (a CLI que substituiu o `gemini`), Chrome DevTools MCP e prompts personalizados.

## Índice

- [Visão Geral](#visão-geral)
- [Pré-requisitos](#pré-requisitos)
- [Configuração do MCP](#configuração-do-mcp)
- [Execução](#execução)
- [Validação e Troubleshooting](#validação-e-troubleshooting)

## Visão Geral

- Conectar o `agy` ao navegador via protocolo Chrome DevTools.
- Executar o script `console.js` para acompanhar os cursos do Hacker Ranges.
- Orquestrar as ações com prompts salvos em `prompts.txt`.

## Pré-requisitos

- **Node.js**: Instalado e acessível no terminal (comando `npx` deve funcionar).
- **agy**: instalado e configurado no seu ambiente Windows (`agy --version` deve responder; `agy update` atualiza). Os comandos `gemini ...` das versões antigas deste README não valem mais.
- **Google Chrome**: Instalado.

## Configuração do MCP

### 1. Iniciar o Chrome com Debugging Remoto

Para que o `agy` possa controlar o navegador, o Chrome deve ser iniciado com uma porta de depuração remota aberta (9222).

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

### 2. Adicionar o servidor MCP no agy

> **Onde roda o `agy`:** nesta máquina ele está instalado só no WSL (Ubuntu), não no PowerShell. Se o PowerShell responder "O termo 'agy' não é reconhecido", rode os comandos do `agy` no terminal do WSL, trocando `npx.cmd` por `npx`. O Chrome continua aberto no Windows pelo passo 1; do WSL, `curl http://localhost:9222/json/version` deve devolver o JSON.
>
> ```bash
> agy mcp add chrome-devtools npx -- chrome-devtools-mcp@latest --browserUrl http://localhost:9222
> ```

No seu terminal (PowerShell ou CMD), registre o servidor MCP do Chrome DevTools:

```powershell
agy mcp add chrome-devtools npx.cmd -- chrome-devtools-mcp@latest --browserUrl http://localhost:9222
```

- O `--` é obrigatório: sem ele, o `agy` entende `--browserUrl` como uma opção dele e recusa.
- No Windows use `npx.cmd`; no WSL ou no Linux, `npx`.
- Rodar o mesmo comando de novo atualiza o servidor. Para tirar: `agy mcp remove chrome-devtools`.

### 3. Conferir o `mcp_config.json`

O `agy` guarda os servidores em `%UserProfile%\.gemini\config\mcp_config.json` (no WSL ou no Linux: `~/.gemini/config/mcp_config.json`). Não existe mais o `config.toml`. Depois do passo 2, o arquivo deve ter:

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx.cmd",
      "args": ["chrome-devtools-mcp@latest", "--browserUrl", "http://localhost:9222"]
    }
  }
}
```

> O `.gemini/settings.json` deste repositório é a configuração da CLI antiga, por projeto. Fica só como referência.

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
   agy mcp list
   ```
   `chrome-devtools` deve aparecer com o status `enabled`. Se estiver `disabled`: `agy mcp enable chrome-devtools`.
5. **Iniciar Automação:**
   Inicie a sessão na pasta do projeto. Os servidores MCP habilitados são carregados sozinhos; não há mais `chat --mcp`:
   ```powershell
   agy
   ```
   Para continuar a última conversa: `agy -c`.
6. **Enviar Prompt:**
   Copie o texto de `prompts.txt` e envie na sessão. Ou comece já com ele: `agy -i "<texto do prompt>"`.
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
  - Verifique se o `mcp_config.json` usa `npx.cmd` (Windows) e traz o `--browserUrl`.
  - Feche e abra o `agy` de novo: os servidores MCP são lidos quando a sessão começa.
- **Chrome não abre:** Verifique o caminho em "C:\Program Files\..." no comando do passo 1. Se instalou em outro local (ex: AppData), ajuste o caminho.