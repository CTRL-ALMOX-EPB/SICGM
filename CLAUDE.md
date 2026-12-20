# Como trabalhar neste projeto

Use sem esperar pedido:

- **Ponytail no modo lite** em qualquer tarefa de código: se ainda não estiver ativo na sessão, invoque a skill `ponytail:ponytail` com `lite`.
- **Graphify** (repositório `CTRL-ALMOX-EPB/SICGM`) para definições, quem chama o quê, impacto de mudanças e "como funciona X". Para arquivos alterados depois do commit indexado, leia o arquivo atual.
- **Mapa Cloudflare** (`../SICGM-WORKERS/CLOUDFLARE.md`, repositório privado `CTRL-ALMOX-EPB/SICGM-WORKERS`, com o código dos Workers em `revisado/`): use junto com o Graphify para saber qual Worker, D1, R2 ou KV atende cada tela. É um retrato datado; confirme na conta antes de mudar algo em produção.
- **Subagente `Explore`** (roda em Haiku) para explorar arquivos quando o Graphify não responder e a busca envolver vários arquivos. Pode lançá-lo sem perguntar. Se o arquivo já é conhecido, leia direto: sai mais barato que abrir um subagente.

- **Retomar o trabalho no SITA:** leia `../SICGM-WORKERS/sessoes/2026-12-20-sita.md` (regras de negócio, tabelas, rotas, procedimento de teste e publicação, backlog). Publicar em produção só com aprovação explícita do usuário.
