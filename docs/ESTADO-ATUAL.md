# Estado atual

24/12/2026.

## Base integrada

[PR #6](https://github.com/rosacruzaurea/static-site/pull/6) integrado em `04cb795c0bcfcd71bfa651c573dc7e5ed94d4f54`, com árvore idêntica ao candidato aprovado. Main e produção institucional não foram alteradas pelo piloto.

## PR #8: piloto textual publicado para revisão

[PR #8](https://github.com/rosacruzaurea/static-site/pull/8), branch `docs/biblioteca-integrada-plano-20261224`, permanece draft, sem merge autorizado. A autorização posterior ao plano v3 liberou a implementação de **uma palestra**, não o canal inteiro.

[Escopo, procedência, privacidade, testes e pendências](BIBLIOTECA-PILOTO.md). A Biblioteca reúne 17 textos e duas gravações; a última, de 15/12/2026, tem página própria e 664 trechos desidentificados. Busca textual, filtros, transcrição HTML sem download e links temporais. Agenda: retorno em 02/02/2027, terças às 20h de Brasília.

Pendente: reprodução incorporada, que requer cópia de mídia enviada ou biblioteca conectada autorizada devido à trilha musical; revisão editorial do Presidium; confirmação da grafia do palestrante principal. O vídeo atual abre no YouTube, não dentro do site. Nenhuma legenda original do YouTube foi alterada.

## Publicação da prévia

URL: https://rosacruzaurea.github.io/static-site/ . Origem preservada: `preview-pages:/`, sem domínio próprio. Somente `site/` e `.nojekyll` podem entrar no artefato. Fonte de aplicação `2c01637221424ff72f40e9f362fc94382b23dfa4`; artefato `fe16e550edbc12d391702f8ea9c6b39bf784c428`. [Pages51573729581](https://github.com/rosacruzaurea/static-site/actions/runs/51573729581) concluído com sucesso. Confirmados 12 arquivos públicos por HTTP/hash e 8 combinações de navegador na URL publicada. Capturas públicas coincidem com as capturas locais versionadas. Commits posteriores de documentação não alteram o artefato. O piloto **não inclui reprodução incorporada**.

Sem configuração de CI específica do PR; verificações locais não equivalem a CI remota. Sem ativação de importação em lote, automações, alterações no YouTube/Pentagrama, DNS ou produção. Referência histórica das decisões: [plano v3](BIBLIOTECA-PLANO.md).

## Verificações desta etapa

183 páginas, 7100 referências locais, 54 URLs de sitemap sem órfãs; 12 grupos de testes da busca/schema, 8 combinações Chrome locais e 8 públicas. Auditoria das quatro variantes públicas da transcrição antes do primeiro commit. Build de produção e verificação SEO passaram em worktree local separada, sem publicação desse modo; prévia permanece noindex. [Evidência pública](previews/biblioteca-piloto/http-public.json), [navegação](previews/biblioteca-piloto/browser-live.json).

## Revisão em andamento: retirar download

Atualização de 24/12: removidos controle de download, geração e arquivo VTT do candidato. Leitura e busca mantidas. Publicação desta revisão a verificar; as evidências e o artefato acima correspondem à versão anterior. Não reintroduzir exportações. A natureza pública permite cópia do texto; não prometer bloqueio técnico total.
