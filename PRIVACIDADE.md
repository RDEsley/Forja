# Privacidade

A Forja não tem servidor, conta, anúncios nem rastreamento. Não usa cookies nem analytics.

## O que é guardado
Tudo o que você registra (perfil, peso, treinos, corridas, refeições, água, medidas, notas) fica **no navegador do seu aparelho**, no `localStorage`. Nada disso é enviado para o autor do app.

Quem hospeda o site (GitHub Pages) vê apenas o acesso normal a uma página estática, como qualquer site.

## Nuvem (opcional)
Se você ativar a nuvem, uma cópia dos seus dados é enviada para um **Gist privado da sua própria conta do GitHub**, usando um token que você mesmo cria. Os dados saem do seu navegador direto para a API do GitHub. O token fica salvo no seu aparelho e dá acesso apenas a gists. Veja [docs/NUVEM.md](docs/NUVEM.md).

## Outras conexões
- **Fonte e ícones:** servidos pelo próprio app, sem chamadas externas.
- **"Ver vídeo no YouTube":** é um link comum que abre uma busca no YouTube quando você toca. O app não envia seus dados.
- **Compartilhar semana:** gera uma imagem no aparelho; ela só sai se você escolher compartilhar.

## Dados sensíveis
Peso, medidas e hábitos alimentares são dados de saúde. Ao exportar um backup ou criar um Gist, guarde com o cuidado que daria a qualquer documento pessoal, e não compartilhe o link do Gist nem o token.

## Apagar tudo
- **No aparelho:** Configurações → **Apagar todos os dados** (confirmação dupla), ou limpe os dados do site no navegador.
- **Na nuvem:** apague o Gist `forja-data.json` em gist.github.com e revogue o token em github.com/settings/tokens.
