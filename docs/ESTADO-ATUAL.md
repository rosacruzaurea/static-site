# Estado atual

24/12/2026.

## Base integrada

[PR #6](https://github.com/rosacruzaurea/static-site/pull/6) integrado em `04cb795c0bcfcd71bfa651c573dc7e5ed94d4f54`, com árvore idêntica ao candidato aprovado. Main e produção institucional não foram alteradas pelo piloto.

## PR #8: piloto textual publicado para revisão

[PR #8](https://github.com/rosacruzaurea/static-site/pull/8), branch `docs/biblioteca-integrada-plano-20261224`, permanece draft, sem merge autorizado. A autorização posterior ao plano v3 liberou a implementação de **uma palestra**, não o canal inteiro.

[Escopo, procedência, privacidade, testes e pendências](BIBLIOTECA-PILOTO.md). A Biblioteca reúne 17 textos e duas gravações; a última, de 15/12/2026, tem página própria e 664 trechos desidentificados. Busca textual, filtros, transcrição HTML sem download e links temporais. Agenda: retorno em 02/02/2027, terças às 20h de Brasília.

Pendente: reprodução incorporada, que requer cópia de mídia enviada ou biblioteca conectada autorizada devido à trilha musical; revisão editorial do Presidium; confirmação da grafia do palestrante principal. O vídeo atual abre no YouTube, não dentro do site. Nenhuma legenda original do YouTube foi alterada.

## Publicação da prévia

URL: https://rosacruzaurea.github.io/static-site/ . Origem preservada: `preview-pages:/`, sem domínio próprio. Aplicação `ebe91e1af96f3fcb5848a4621b4b370493e2aa3d`; artefato `70c13c9279bca5f61cf2e75dd3d792ef77774429`, com 312 arquivos públicos e `.nojekyll`. [Pages51581943032](https://github.com/rosacruzaurea/static-site/actions/runs/51581943032) concluído com sucesso. Correção remove somente a oferta de download: página e índice públicos continuam disponíveis. O arquivo VTT antigo retorna HTTP404. Commits posteriores de documentação não alteram o artefato.

Sem configuração de CI específica do PR; verificações locais não equivalem a CI remota. Sem ativação de importação em lote, automações, alterações no YouTube/Pentagrama, DNS ou produção. Referência histórica das decisões: [plano v3](BIBLIOTECA-PLANO.md).

## Verificações da retirada do download

183 páginas, 7099 referências locais, 54 URLs de sitemap sem órfãs; 13 grupos de testes de busca/schema; 3 cenários Chrome locais e 3 públicos (celular/desktop com JS e celular sem JS). 664 trechos legíveis e nenhum controle de download. Três arquivos públicos conferidos por HTTP/hash e antigo VTT com HTTP404. Fonte textual e índice de busca inalterados. [HTTP](previews/biblioteca-sem-download/http-public.json), [navegação](previews/biblioteca-sem-download/browser-public.json).

A validação ampla do piloto inicial e as verificações de VTT anteriores são históricas; não reintroduzir exportações por causa desses registros. A solicitação atual retira botão, gerador e arquivo de download. Leitura e busca continuam públicas; não se promete impedir cópia/salvamento, apagar caches ou reescrever o histórico Git.
