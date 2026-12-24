# Ingresso

Entrada nos menus desktop, móvel e auxiliares. Abre diretamente a página oficial https://conteudos.rosacruzaurea.org.br/autoconhecimento-e-espiritualidade na mesma aba. Não incorpora scripts RD Station nem cria formulário local. Demais links e a página intermediária existente permanecem preservados.

Conferência pública de24/12/2026: formulário enviado para https://cta-redirect.rdstation.com/v2/conversions, identificador autoconhecimento-e-espiritualidade. Redirecionamento após sucesso configurado para https://conteudos.rosacruzaurea.org.br/em-busca-do-sentido-da-vida. Nenhum cadastro submetido. Notificações, destinatários internos e automações dependem de consulta autorizada ao painel RD Station.

Fonte do destino: signupUrl em content/site.json. Modelos: content/visual/header.html e tools/build.mjs; resolução explícita no tools/visual.mjs evita transformar este acesso direto em página intermediária. Verificação: node tools/check-ingresso.mjs. Manter coleta e rastreamento externos somente após navegação intencional.

## Revisão

Branch feat/ingresso-20261224, construída sobre o candidato fc2d8df8c878e430dd7f8a4e04a33025eb1e86d2 do PR6 ainda aberto. A revisão mantém esse trabalho; não representa merge do PR6 nem produção. Alteração incremental: ingresso nos menus, resolução do destino externo e espaçamento desktop. O preview compartilhado passa a representar o candidato mais novo quando a publicação for confirmada.
