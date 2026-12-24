# Biblioteca integrada: plano v1

24/12/2026. **Proposta para discussão, não implementação aprovada.** Nenhum importador, índice privado, serviço de busca ou nova página foi implementado nesta etapa. Este documento não autoriza infraestrutura, contratação, automação ou publicação em produção.

## 1. Objetivo e diagnóstico

Uma biblioteca pesquisável de textos e vídeos da Escola, com assuntos, palestrantes, datas e links para o momento em que um tema é tratado. A direção é consistente; faltam decisões sobre universo do acervo, privacidade das transcrições, reprodução, datas e operação.

A base integrada no PR #6 contém 17 artigos e duas gravações destacadas em `content/site.json`. Isso não é o inventário do canal. A consulta inicial à aba de transmissões trouxe 30 gravações anteriores, não todos os vídeos/Shorts/playlists. A próxima etapa exige inventário paginado e reconciliação por ID.

**Sobre o YouTube:** não é correto afirmar que ele ignora o conteúdo falado. Sua documentação inclui o conteúdo do vídeo entre os sinais de relevância [S1]; a transcrição permite saltar para uma fala [S2]. O Ask YouTube também documenta resultados com trechos e timestamps, com disponibilidade limitada por idioma/região [S3]. Na consulta, exigia interface em inglês e sua lista de países não incluía o Brasil; não foi testada conta específica.

O diferencial aqui é uma busca transversal e controlada do acervo da Escola: artigos e vídeos juntos, taxonomia própria, filtros consistentes, cobertura auditável e acesso a passagens relevantes. Não depende de uma alegada ausência de busca no YouTube.

## 2. Navegação, consolidação e datas

- **Biblioteca:** listagem única com textos e gravações atuais, depois todos os vídeos do escopo público confirmado. Filtros por formato, tema, palestrante, período e disponibilidade de busca na fala.
- **Palestras ao vivo:** próximas transmissões e encontros em andamento. A gravação disponível passa ao acervo pelo mesmo ID, sem duplicação. Se não houver próximo evento, informar retorno confirmado. Enquanto faltar a data, proposta sujeita a aceite: “A nova programação será divulgada em breve”. Não inferir retorno pela periodicidade anterior.
- **Ingresso:** cadastro externo atual, sem nova coleta.
- Biblioteca de Serviços e Conferências tem escopo próprio e rota direta. Não fundir automaticamente esse acervo nem expor conteúdo restrito.
- Preservar URLs atuais de textos, categorias, tags e marcadores; qualquer substituição exige migração explícita.

**Ordenação:** mais recentes primeiro, inclusive com filtros. Oferecer “mais antigos” e “relevância” como alternativas explícitas. Em busca, ordenar os melhores trechos dentro de cada vídeo, respeitando a ordenação escolhida para as entradas.

Separar realização da palestra, publicação no YouTube e publicação/atualização do artigo. Proposta: recência pela realização comprovada; na falta, publicação do vídeo com rótulo “Publicado em”. Texto independente usa sua publicação. Atualizar artigo não torna a palestra recente. Não usar `publishedAt` como prova da data da palestra; em lives, distinguir início efetivo da previsão. Filtro “data da palestra” não mistura datas inferidas: oferecer publicação separadamente e “data da palestra não informada”. Confirmar essa regra editorial.

## 3. Registro e página permanente de vídeo

Uma entrada por `channelId + videoId`, com URL estável mesmo após mudança de título ou chegada do artigo. Visual próximo às entradas de texto existentes.

Campos públicos propostos:

- Identificadores, URL do vídeo, URL local canônica, idioma, duração, formato, miniatura e playlists/séries.
- Título e descrição originais preservados; título/resumo editorial em campos separados, com origem e revisão.
- Datas distintas de realização, publicação, atualização e conferência, com fonte, precisão e fuso quando houver horário.
- Palestrante(s) com ID estável, aliases confirmados e procedência. “Não informado” quando desconhecido; não identificar por rosto/voz nem confundir canal, autor do artigo e palestrante.
- Tags originais disponíveis e tags editoriais separadas. Vocabulário controlado e aliases para evitar fragmentação; preservar termos originais. Sugestões automáticas passam por revisão, especialmente relações doutrinárias.
- Artigo opcional, estado editorial, autor e datas próprios, relações com conteúdos existentes e relacionados.
- Estado da fala pesquisável: sem transcrição, recebida, em revisão, indexada, desatualizada ou retirada. Ausência de resultado não prova ausência do tema em vídeo sem cobertura.

A ficha começa com título, datas, descrição e vídeo/link. O artigo futuro entra na mesma página quando desenvolver esse conteúdo. Artigo independente já publicado mantém sua URL e recebe relação com o vídeo. Evitar duplicar cards para a mesma palestra e não escolher `canonical` entre conteúdos distintos só por compartilharem vídeo.

Não gerar artigos/transcrições nesta etapa. Artigos futuros seguem fontes, intenção e revisão editorial da Escola; transcrição automática não equivale a texto aprovado.

## 4. Busca completa: proposta funcional

- Pesquisar título, descrição, corpo integral dos textos publicados, palestrante, tags e segmentos de transcrições autorizadas para indexação.
- Termos e frases, sem distinção de acentos/maiúsculas; erros comuns e aliases controlados. Não presumir equivalência entre conceitos espirituais diferentes.
- Filtros combináveis: formato, palestrante, assunto, intervalo de realização, intervalo de publicação, idioma, série e cobertura de transcrição. Datas por controles explícitos, em formato brasileiro, não apenas texto livre.
- Resultados agrupados por entrada, indicando correspondência em título, descrição, artigo, tag, palestrante ou fala. Um vídeo com muitas ocorrências não domina toda a página.
- Ocorrências com horário e “Assistir a partir deste ponto”. Trecho literal somente se aprovado; padrão mais restritivo: título público + timestamp + indicação de correspondência, sem transcrição literal.
- Paginação, contagem, filtros visíveis/removíveis e estado vazio útil. Cobertura do acervo e indisponibilidade do serviço claramente sinalizadas. Navegação por teclado, leitor de tela e celular integram o aceite.

Recomendação: começar por busca textual/frases com índice invertido ou FTS, previsível e testável. Avaliar busca semântica por assunto depois, com consultas reais e revisão de falsos positivos. Não incluir chatbot ou respostas doutrinárias geradas por consequência do pedido.

## 5. Transcrições e arquitetura

**Índice textual enviado ao navegador é público, mesmo sem download na interface.** JSON, JavaScript, arquivos comprimidos e posições/termos podem revelar ou permitir reconstruir texto. `noindex`, `robots.txt` e origem privada não protegem o que o build publica.

### Recomendação sujeita a aprovação

1. Site estático público: catálogo, fichas, descrições e artigos.
2. Armazenamento privado de transcrições/versões, fora de `site/`, do repositório público, de artefatos e logs públicos.
3. Serviço de busca em ambiente próprio aprovado, com índice privado. Retorna apenas campos públicos aprovados e timestamps pertinentes, nunca arquivo integral ou índice.
4. Importação/indexação autenticadas; credenciais do YouTube e do armazenamento nunca no frontend.

Pages continua servindo o estático; a busca privada precisa de serviço separado. Não instalá-lo na infraestrutura do assistente por conveniência. Provedor, custo, operação, backup e responsáveis dependem do volume/requisitos e de aprovação. Alternativa simples: ficar 100% estático e buscar só textos/metadados públicos; **não atende** busca na fala com transcrição privada.

Formato privado: `videoId`, idioma, origem/autorização, versão, revisão e segmentos `startMs`, `endMs`, `text`; falante apenas quando confirmado. Preferir SRT/VTT com tempos. Texto corrido não basta para localizar um momento confiável. Cortes/substituição do vídeo e correções exigem validar tempos e reindexar.

Mesmo sem texto retornado, uma busca pública revela informação pela relação consulta/timestamp. Não prometer sigilo absoluto contra inferência. Se a exigência for confidencialidade estrita da fala, busca pública desse conteúdo é incompatível: limitar conteúdo pesquisável ou acesso.

Controles mínimos: resposta com campos explicitamente permitidos; nenhuma rota pública de transcrição/exportação/índice; limites de consulta/paginação/taxa; administração autenticada; segredos separados; texto/URLs tratados com segurança; exclusão de índice/cache ao retirar conteúdo. CORS e rate limit não são garantia de sigilo. Consultas sobre espiritualidade podem revelar interesses sensíveis: não reter texto de pesquisa associado a pessoas por padrão; definir política antes de analytics.

Se o serviço falhar, catálogo/páginas permanecem acessíveis e a busca na fala informa indisponibilidade, sem fingir cobertura completa.

## 6. SEO e reprodução: decisões distintas

**Índice privado não é SEO público.** Google poderá indexar ficha, descrição, artigo, tags e capítulos públicos aprovados. Transcrição privada não entra em HTML, JSON-LD, sitemap ou conteúdo especial para robôs. Não prometer indexação externa do texto privado da fala.

Cada ficha terá título/descrição próprios, URL estável, links internos e compartilhamento. `Article` só com artigo publicado; `VideoObject` conforme conteúdo real e elegibilidade, sem promessa de rich results. Organização, autor do artigo e palestrante têm papéis separados.

- **Link para YouTube:** mantém ausência de carregamento automático de terceiros. A página pode receber SEO textual, mas link não equivale a vídeo incorporado elegível aos recursos de vídeo do Google.
- **Player incorporado:** melhora a jornada local e pode permitir página de exibição dedicada; exige revisão de privacidade, CSP e carregamento externo. Se o player só surgir após clique, Google pode não descobri-lo: sua documentação orienta não depender de ação do usuário [S5]. Não contornar consentimento mostrando experiência diferente ao robô.

Proposta inicial: manter link até decisão explícita. Se reprodução local/SEO de vídeo forem prioritários, desenhar página com vídeo proeminente e validar experiência real. Não prometer resultado de vídeo apenas por adicionar schema.

Capítulos públicos aprovados podem usar `Clip` quando página/player atenderem aos requisitos [S4]. Não adotar `SeekToAction` só por existir `t=` no YouTube: exige suporte de URL e condições de acesso do Google ao vídeo. Links internos de busca com timestamp continuam úteis independentemente desses recursos de SEO.

Prévia mantém `noindex`. Indexação real somente após publicação autorizada no domínio final e verificações de canonical, robots, sitemap, player e Search Console. Não gerar milhares de URLs indexáveis de busca/filtros ou páginas vazias de tags. Tags organizam assuntos; não garantem posição no Google.

## 7. Inventário e manutenção

- Confirmar canal por ID estável e escopo público. Paginar uploads pela API oficial, obter metadados e reconciliar IDs/duplicatas [S6]. Consultar futuras lives pela fonte apropriada; amostra de `streams` não comprova completude.
- Relatar contagens: descobertos, elegíveis, excluídos com motivo, fichas criadas, artigos vinculados, transcrições recebidas e vídeos com busca temporal validada. Cobertura de catálogo é diferente de cobertura de fala.
- API/credencial só em processo servidor autorizado; verificar cotas, custos e políticas atuais de atualização/retenção de metadados e miniaturas. Raspagem frágil não garante completude permanente.
- Legendas visíveis não significam download irrestrito na API: `captions.download` requer permissão de editar legendas [S7]. Planejar entrega autorizada de SRT/VTT ou conexão adequada. Não baixar áudio nem criar transcrições nesta etapa.
- Sincronização idempotente por ID; campos de origem/editoriais separados. Alterar título/descrição no YouTube não sobrescreve artigo ou curadoria humana.
- Privados, não listados, membros e removidos não entram automaticamente. Mudança de privacidade exige revisar ficha, busca, cache e SEO, sem manter cópia pública por inércia.
- Sugestão: atualização diária de metadados, mais revisão antes de eventos, a confirmar. Falhas preservam último estado válido e geram aviso, não apagam o acervo. Nenhuma automação criada agora.
- Definir publicação de fichas automática ou após revisão; transcrições não revisadas podem omitir termos/atribuir falas incorretamente. Estabelecer aceite editorial antes de indexá-las.

## 8. Etapas e aceite

1. **Plano:** resolver decisões abaixo, aprovar arquitetura, escopo e responsáveis. Sem implementação nesta etapa.
2. **Inventário:** universo autorizado, relação com textos/gravações atuais, duplicatas, datas, palestrantes, tags e lacunas.
3. **Piloto aprovado:** amostra com/sem artigo, com/sem transcrição, sem data conhecida, vários palestrantes, evento futuro e item retirado. Catálogo e busca antes da expansão.
4. **Busca temporal:** fonte privada, índice/API e referência de consultas/tempos. Testar frases entre segmentos, acentos, aliases, filtros, datas, paginação e remoção.
5. **Cobertura:** importar e verificar todo o universo acordado; medir desempenho real antes de otimizar/adotar semântica.
6. **Revisão/publicação:** prévia e revisão editorial/técnica, segurança e SEO. Merge e produção sob autorização própria.

Aceite mínimo: URLs antigas preservadas; nenhum palestrante/data/artigo inventado; cada ID elegível reconciliado; cobertura de fala explícita; salto temporal correspondente à passagem; resultados de texto levam ao conteúdo correto; nenhum índice/arquivo privado em build ou Git público; retirada efetiva; filtros/ordenação coerentes; falha honesta do serviço; testes negativos e de limites. Piloto não comprova cobertura total.

## 9. Decisões para a próxima rodada

1. **Acervo:** somente `@rosacruzaurea`? Todos inclui Shorts, chamadas, entrevistas e transmissões completas? Recomendação: todos os públicos desse canal, separados por formato; privados/não listados fora por padrão.
2. **Transcrições:** quem fornece/revisa, formato/idiomas? Proibição é de arquivo integral/download ou também de qualquer trecho no resultado? Recomendação inicial: arquivo/índice privados e sem texto literal no resultado até decisão.
3. **Infraestrutura:** aceitar site estático + serviço privado de busca? Existe provedor, orçamento ou responsável previsto?
4. **Reprodução/SEO:** YouTube externo ou player no site? Qual prioridade entre carregar terceiros só após clique e elegibilidade de vídeo no Google? SEO textual permanece possível.
5. **Editorial:** confirmar regra de datas/recência; fonte dos palestrantes; quem valida tags/descrições/artigos. Manter original e resumo editorial separados.
6. **Operação:** frequência e aprovação antes de publicar novas fichas. Nenhuma automação ativa por este plano.
7. **Agenda:** data de retorno pendente; aceitar aviso provisório? Tratar no novo trabalho, não retroativamente no PR #6 integrado.

## Fontes primárias consultadas em 24/12/2026

- S1. [YouTube: funcionamento da busca](https://support.google.com/youtube/answer/16090438?hl=en). Conteúdo é sinal, não prova de recuperação exaustiva.
- S2. [Transcrições e navegação por fala](https://support.google.com/youtube/answer/15930243?hl=en). Requer legendas disponíveis.
- S3. [Ask YouTube e disponibilidade](https://support.google.com/youtube/answer/16943763?hl=en). Disponibilidade pode mudar.
- S4. [Google: VideoObject, Clip, SeekToAction](https://developers.google.com/search/docs/appearance/structured-data/video). Requisitos não garantem destaque.
- S5. [Google: SEO de vídeos](https://developers.google.com/search/docs/appearance/video). Página indexada não comprova vídeo indexado.
- S6. [YouTube API: uploads do canal](https://developers.google.com/youtube/v3/guides/implementation/videos). Inventário completo ainda não executado.
- S7. [YouTube API: download de legendas](https://developers.google.com/youtube/v3/docs/captions/download). Exige permissão adequada.
