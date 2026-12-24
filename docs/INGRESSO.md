# Ingresso

Entrada nos menus desktop, móvel e auxiliares. Abre diretamente a página oficial https://conteudos.rosacruzaurea.org.br/autoconhecimento-e-espiritualidade na mesma aba. Não incorpora scripts RD Station nem cria formulário local. Demais links e a página intermediária existente permanecem preservados.

Conferência pública de24/12/2026: formulário enviado para https://cta-redirect.rdstation.com/v2/conversions, identificador autoconhecimento-e-espiritualidade. Redirecionamento após sucesso configurado para https://conteudos.rosacruzaurea.org.br/em-busca-do-sentido-da-vida. Nenhum cadastro submetido. Notificações, destinatários internos e automações dependem de consulta autorizada ao painel RD Station.

Fonte do destino: signupUrl em content/site.json. Modelos: content/visual/header.html e tools/build.mjs; resolução explícita no tools/visual.mjs evita transformar este acesso direto em página intermediária. Verificação: node tools/check-ingresso.mjs. Manter coleta e rastreamento externos somente após navegação intencional.

## Revisão consolidada

Alteração incorporada ao [PR6](https://github.com/rosacruzaurea/static-site/pull/6), branch feat/paridade-visual-20261223, preservando todo o trabalho anterior. Fonte da aplicação: dacc008febbf110997575da26e7fd858bd1b8fd3. A prévia compartilhada https://rosacruzaurea.github.io/static-site/ corresponde a essa árvore site, publicada em1522c0e6b3ba3e6fbb2b5fa1055a90c582d53d6b. Commits posteriores que só alteram documentação não exigem republicar os mesmos arquivos.

O [PR7](https://github.com/rosacruzaurea/static-site/pull/7) foi a revisão separada desta alteração e é substituído pelo PR6, sem merge na main. Manter revisão humana; não há migração da produção institucional.
