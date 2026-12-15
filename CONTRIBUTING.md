# Contribuindo

Obrigado pelo interesse! O projeto é pequeno e sem build; qualquer um consegue mexer.

## Rodar
```bash
git clone https://github.com/RDEsley/Forja.git
cd Forja
python -m http.server 8080      # ou: npx serve
```
Abra http://localhost:8080. O service worker só funciona em `localhost` ou HTTPS. Se uma mudança não aparecer, desmarque o cache em DevTools → Application → Service Workers → *Update on reload*.

## Antes de abrir um PR
1. **Sem dependências e sem build.** JavaScript puro, sem frameworks, sem CDN. Isso é uma decisão do projeto (ver [Arquitetura](docs/ARQUITETURA.md)).
2. **Idioma:** interface e comentários em português do Brasil.
3. **Datas:** use sempre o objeto `D` (`D.key`, `D.today`...). Nunca `toISOString()` para a chave do dia.
4. **Texto vindo do usuário** vai para o HTML sempre com `esc()`.
5. **Estado:** altere com `store.update(fn)`. Se mudar o formato dos dados, aumente `SCHEMA_VERSION`, escreva a migração e atualize [docs/DADOS.md](docs/DADOS.md).
6. **Acessibilidade:** alvos de toque de pelo menos 44 px, `aria-label` em botões só com ícone, contraste AA, e respeite `prefers-reduced-motion`.
7. **Offline:** novo arquivo do app entra na lista `SHELL` do `sw.js`.
8. **Publicação:** aumente `CACHE_VERSION` em `sw.js` e `APP_VERSION` em `js/main.js`, e registre no [CHANGELOG](CHANGELOG.md).

## Checklist de testes (manual)
Não há suíte automatizada. Antes de enviar, no celular ou no modo dispositivo do navegador (~412 px):

- [ ] Primeiro acesso (limpe o `localStorage`): as 3 telas, metas calculadas
- [ ] Começar treino, marcar séries, ver o timer de descanso, finalizar
- [ ] Modo academia e **Como fazer** abrem e fecham
- [ ] Timer de intervalado: fases trocam, o ✕ fecha
- [ ] Registrar corrida, água, refeição, peso; **Desfazer** funciona
- [ ] Recarregar a página: nada se perde
- [ ] Modo avião depois de uma visita: o app abre
- [ ] Console do navegador sem erros
- [ ] Tema claro e escuro legíveis

## Mudanças que ajudam bastante
- Animações em `js/moves.js` para novos exercícios.
- Tradução ou variações do plano (outros objetivos, outros níveis).
- Testes automatizados das regras de `logic.js` (são funções puras sobre o estado).
- Relatos de bugs com aparelho, navegador e passos para reproduzir.

## Commits
Mensagens curtas no imperativo, em português: `Corrige timer que não fechava`, `Adiciona animação do remada alta`.
