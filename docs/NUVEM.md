# Backup e nuvem

## Visão geral
O app funciona 100% offline. Tudo é salvo no `localStorage` do navegador. A nuvem é **opcional** e serve só de cópia de segurança e para usar em mais de um aparelho.

A cópia fica num **Gist privado do seu GitHub**: um arquivo `forja-data.json` com o estado inteiro. Não há servidor do app nem conta própria. Os dados só passam entre o seu navegador e a API do GitHub.

## Ativar
1. Crie um token em https://github.com/settings/tokens/new?scopes=gist (permissão **gist** apenas; escolha *No expiration*, ou lembre de renovar).
2. Configurações → Nuvem → cole o token → **Conectar**.
3. O app procura um Gist chamado `forja-data.json` na sua conta; se não achar, cria um privado.

O ícone de nuvem no topo mostra o estado: verde (ok), azul piscando (sincronizando), amarelo (sem internet), vermelho (erro).

## Quando sincroniza
- Alguns segundos depois de qualquer alteração.
- Ao voltar a ter internet.
- Ao abrir o app e ao trocar de aba ou app (voltar para a tela).
- Manualmente, em **Sincronizar agora**.

## Conflitos
Cada lado guarda o momento da última alteração.

| Situação | O que acontece |
|---|---|
| Só este aparelho mudou | Envia para a nuvem |
| Só a nuvem mudou | Baixa para este aparelho |
| Os dois mudaram | **Vence o mais recente**; a versão perdida é guardada em `forja:conflict-backup` no aparelho |
| Primeira conexão e já existe backup na nuvem | O app pergunta qual lado manter |

O app não mescla campo a campo: ele escolhe um dos dois estados inteiros.

## Usar em outro aparelho
Instale o app, conclua o primeiro acesso, vá em Configurações → Nuvem e cole o **mesmo token**. O app acha o Gist e pergunta se você quer baixar os dados.

## Segurança do token
- O token fica salvo só no `localStorage` do seu navegador. Quem tiver acesso ao aparelho desbloqueado pode ler.
- Ele só tem permissão de **gist**: não acessa seus repositórios.
- Para revogar: github.com/settings/tokens → apague o token. O app mostra "Token inválido" e volta a funcionar só local.
- Um Gist "privado" não é listado publicamente, mas quem tiver o link consegue abrir. Não compartilhe o link.

## Backup manual
Configurações → **Exportar JSON** baixa `forja-backup-AAAA-MM-DD.json`. **Importar JSON** valida o arquivo e pede confirmação antes de substituir tudo. Vale exportar antes de apagar dados ou trocar de celular.

## Problemas
| Mensagem | Causa |
|---|---|
| Token inválido ou expirado | O token foi apagado ou venceu. Gere outro e conecte de novo |
| Gist não encontrado | O Gist foi apagado. Conecte de novo para criar um |
| Sem internet | Normal; envia sozinho quando voltar |
| Armazenamento cheio ou bloqueado | O navegador recusou salvar (modo anônimo?). Exporte um backup |
