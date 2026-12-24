# Biblioteca integrada: plano v3

24/12/2026. **Plano v3 preservado como referência da rodada de discussão.** A autorização posterior liberou um piloto de uma palestra. Estado e limitações da execução em [BIBLIOTECA-PILOTO.md](BIBLIOTECA-PILOTO.md). As menções abaixo a “não implementar nesta etapa” pertencem à rodada anterior. Este documento não autoriza infraestrutura, contratação, automação ou publicação em produção.

## 1. Objetivo e diagnóstico

Uma biblioteca pesquisável de textos e vídeos da Escola, com assuntos, palestrantes, datas e links para o momento em que um tema é tratado. Escopo definido: conteúdo longo, sem Shorts nem chamadas; transcrições públicas após revisão e remoção de dados sensíveis; frases curtas nos resultados; reprodução dentro do site; sem busca privada nesta fase. Carregamento inicial do player e transcrição legível na página foram escolhidos. Há disponibilidade humana de acesso ao Studio informada, ainda sem exportação testada. Permanecem a validação de uma amostra de legendas, verificações técnicas de publicação/privacidade e detalhes de operação.

A base integrada no PR #6 contém 17 artigos e duas gravações destacadas em `content/site.json`. Isso não é o inventário do canal. A consulta inicial à aba de transmissões trouxe 30 gravações anteriores, não todos os vídeos/Shorts/playlists. A próxima etapa exige inventário paginado e reconciliação por ID.

**Sobre o YouTube:** não é correto afirmar que ele ignora o conteúdo falado. Sua documentação inclui o conteúdo do vídeo entre os sinais de relevância [S1]; a transcrição permite saltar para uma fala [S2]. O Ask YouTube também documenta resultados com trechos e timestamps, com disponibilidade limitada por idioma/região [S3]. Na consulta, exigia interface em inglês e sua lista de países não incluía o Brasil; não foi testada conta específica.

O diferencial aqui é uma busca transversal e controlada do acervo da Escola: artigos e vídeos juntos, taxonomia própria, filtros consistentes, cobertura auditável e acesso a passagens relevantes. Não depende de uma alegada ausência de busca no YouTube.

## 2. Navegação, consolidação e datas

- **Biblioteca:** listagem única com textos e gravações atuais, depois os vídeos públicos de conteúdo longo do canal confirmado. Excluir Shorts e chamadas independentemente da duração. Conteúdo ambíguo segue para triagem editorial; não definir um corte arbitrário de minutos para decidir o que é palestra. Filtros por formato, tema, palestrante, período e disponibilidade de busca na fala.
- **Palestras ao vivo:** próximas transmissões e encontros em andamento. Retorno definido para **02/02/2027, terça-feira**, com palestras às terças-feiras, sempre às **20h, horário de Brasília**. Representar o fuso por `America/Sao_Paulo`. Antes do retorno, aviso proposto: “Nossas palestras retornam em 2 de fevereiro de 2027. Encontros às terças-feiras, às 20h, horário de Brasília.” A recorrência não cria títulos, links ou vídeos fictícios; listar somente agendamentos confirmados. Depois dessa data, retirar o aviso de retorno vencido e mostrar a programação efetiva ou a informação semanal. Gravação disponível entra no acervo pelo mesmo ID, sem duplicação.
- **Ingresso:** cadastro externo atual, sem nova coleta.
- Biblioteca de Serviços e Conferências permanece fora desta busca. Seu conteúdo tem fluxo editorial próprio de livros e indexação no Pentagrama, conforme orientação recebida; este plano não audita essa indexação nem altera o site Pentagrama. Preservar a rota existente, sem nova indexação privada ou fusão de acervos.
- Preservar URLs atuais de textos, categorias, tags e marcadores; qualquer substituição exige migração explícita.

**Ordenação:** mais recentes primeiro, inclusive com filtros. Oferecer “mais antigos” e “relevância” como alternativas explícitas. Em busca, ordenar os melhores trechos dentro de cada vídeo, respeitando a ordenação escolhida para as entradas.

Separar realização da palestra, publicação no YouTube e publicação/atualização do artigo. Proposta: recência pela realização comprovada; na falta, publicação do vídeo com rótulo “Publicado em”. Texto independente usa sua publicação. Atualizar artigo não torna a palestra recente. Não usar `publishedAt` como prova da data da palestra; em lives, distinguir início efetivo da previsão. Filtro “data da palestra” não mistura datas inferidas: oferecer publicação separadamente e “data da palestra não informada”. Confirmar essa regra editorial.

## 3. Registro e página permanente de vídeo

Uma entrada por `channelId + videoId`, com URL estável mesmo após mudança de título ou chegada do artigo. Visual próximo às entradas de texto existentes.

Campos públicos propostos:

- Identificadores, URL do vídeo, URL local canônica, idioma, duração, formato, miniatura e playlists/séries.
- Título e descrição de origem, com procedência e revisão. Apenas a versão aprovada e sem dados sensíveis pode ser publicada; preservar originais necessários em área restrita, não no Git público. Título/resumo editorial em campos separados, sem sobrescrita automática da curadoria.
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
- Ocorrências com horário e “Assistir a partir deste ponto”. Frase curta permitida, exclusivamente da transcrição revisada e liberada, com contexto suficiente para não alterar o sentido. Nunca retornar texto bruto ou trecho omitido por privacidade.
- Paginação, contagem, filtros visíveis/removíveis e estado vazio útil. Cobertura do acervo e indisponibilidade do índice claramente sinalizadas. Navegação por teclado, leitor de tela e celular integram o aceite.

Recomendação: começar por busca textual/frases com índice invertido ou FTS, previsível e testável. Avaliar busca semântica por assunto depois, com consultas reais e revisão de falsos positivos. Não incluir chatbot ou respostas doutrinárias geradas por consequência do pedido.

## 5. Transcrições públicas e busca estática

A exigência anterior de índice privado foi substituída: **transcrições revisadas podem ser públicas no GitHub e indexadas pelo Google**. Não usar backend privado nesta fase. O site pode ter catálogo, transcrições aprovadas e índice público de busca executado no navegador.

Proposta técnica: índice invertido público com metadados, termos e segmentos temporais; carregamento em partes e processamento fora da interface quando necessário. Escolher biblioteca e tamanho dos blocos somente após medir o inventário e o piloto. Não obrigar o celular a baixar todo o acervo para abrir a Biblioteca. Textos e fichas continuam acessíveis sem JavaScript; busca avançada depende de JS e deve informar falhas honestamente. Nenhuma dependência foi escolhida ou instalada agora.

Publicar no GitHub significa aceitar cópias, forks, caches e indexação. Remover depois da versão atual não elimina histórico nem cópias externas. A remoção de dados sensíveis precisa ocorrer **antes do primeiro commit**, não antes do merge: branch e PR públicos já expõem arquivos.

### Fluxo de revisão obrigatório antes da publicação

1. Receber/exportar a transcrição bruta em área de trabalho restrita, fora do repositório público, artefatos, logs e anexos públicos. Retenção apenas necessária e autorizada.
2. Revisar dados pessoais e sensíveis por contexto: contatos privados, endereços particulares, documentos, saúde, relatos pessoais identificáveis e identificação de participantes/perguntas quando não autorizada. Não tratar toda atribuição de palestrante ou referência histórica como dado a apagar; preservar o que for editorialmente aprovado para publicação.
3. Fazer triagem automática como auxílio e revisão humana contextual. Busca por padrões não certifica anonimização; considerar identificadores indiretos e combinações de informações. Marcar omissões quando necessário, sem fabricar paráfrase ou fala.
4. Conferir também títulos, descrições, nomes de arquivo, metadados, tags, capítulos, snippets, índice e diffs. Não publicar um original sensível apenas para preservar a descrição do YouTube.
5. Submeter a versão exata à instância editorial designada; aprovação de texto, palestrantes, tags e omissões precisa corresponder à revisão que será publicada. Autorização editorial não substitui revisão técnica nem autoriza produção por si só.
6. Somente a versão liberada alimenta Git público, HTML, downloads e busca. Testar negativamente que termos omitidos não aparecem em nenhum artefato. Registrar revisão/procedência sem replicar o dado removido em relatório público.

**Limite importante:** retirar dados da transcrição não os retira do áudio, imagem ou legenda do vídeo original. Se a omissão for necessária para proteger alguém, revisar também a elegibilidade do vídeo incorporado e dos links temporais. Pode ser necessário editar a origem ou suspender a entrada até decisão humana; este plano não autoriza editar o canal. Não prometer proteção integral pela limpeza do texto.

### Legendas e alternativa de transcrição

- Preferir legendas existentes: YouTube Studio permite baixar faixas dos próprios vídeos [S8]. A API `captions.download` permite solicitar SRT/VTT com a autorização necessária para editar legendas [S7]. Isso não confirma que todos os vídeos tenham legendas nem que a sessão possua esse acesso; testar amostra antes de planejar extração em lote.
- A documentação do Studio confirma download, mas não garante formato específico em todas as interfaces. Se exportar SBV/VTT, converter para SRT preservando tempos, sem retranscrever desnecessariamente.
- Sem faixa utilizável: recomendação **Whisper local**, modelo multilíngue em português, com saída SRT/VTT [S9]. Usar arquivos fornecidos pela equipe ou biblioteca de mídia conectada/autorizada, em máquina adequada e aprovada. Não instalar nem executar na infraestrutura do assistente por inferência. Não enviar originais sensíveis a transcrição em nuvem sem avaliação/autorização.
- Correção humana necessária, especialmente vocabulário da Escola, nomes, silêncio, sobreposição de vozes e tempos. Não inferir a identidade do palestrante pela voz. Comparar amostra com o áudio autorizado antes de escolher modelo/escala.

Formato: `videoId`, idioma, origem, versão, revisão e segmentos `startMs`, `endMs`, `text`; falante somente quando confirmado. Preservar o arquivo aprovado SRT/VTT e gerar estrutura pública de busca a partir dele. Textos corridos sem tempos não bastam para localizar uma fala. Cortes no vídeo exigem realinhar segmentos; omissões textuais não devem deslocar todos os tempos seguintes.

Não reter consultas associadas a visitantes por padrão. Busca local reduz necessidade de transmitir pesquisas a um servidor próprio, mas não elimina registros da hospedagem nem dados enviados ao player. Se o índice falhar, catálogo e fichas continuam acessíveis, com aviso de cobertura/indisponibilidade.

## 6. SEO, transcrição legível e player incorporado

**Decisão:** assistir dentro do site. Proposta de página de exibição dedicada por vídeo, player proeminente próximo do início, descrição e datas; artigo futuro e transcrição abaixo. Se o artigo dominar a página e o vídeo se tornar acessório, ela pode não ser elegível como página de vídeo; preservar a jornada de assistir como principal [S5].

**Formato aprovado para o plano:** transcrição revisada no HTML público da própria página, acessível às pessoas em seção recolhível “Ler transcrição”, sem buscá-la apenas após clique. Manter artigo editorial e transcrição distinguíveis. A decisão não significa que já foi implementada.

O painel nativo “Mostrar transcrição” do YouTube não tem integração documentada no player/API oficiais. É possível mostrar as legendas do próprio player (`cc_load_policy`/`cc_lang_pref`), mas o painel textual da página deve usar a transcrição exportada e revisada, com navegação temporal pelo player (`seekTo`) [S11]. Isso reaproveita as legendas existentes quando adequadas, sem exigir nova transcrição. A legenda nativa continua vindo do YouTube e não recebe automaticamente omissões/correções do texto local. Não acessar o conteúdo interno do iframe como método de extração.

Só guardar SRT no GitHub ou um índice em JSON não garante que o Google associe todo o texto à página do vídeo. Arquivos podem ser descobertos separadamente; o alvo de SEO é a página do site, com conteúdo público legível, URL própria e canonical coerente. Não mostrar texto exclusivamente a robôs nem publicar conteúdo omitido em JSON-LD.

**Melhor desenho para elegibilidade de vídeo:** player incorporado no HTML renderizado sem exigir clique para inseri-lo, vídeo principal visível, miniatura estável, título/descrição específicos, `VideoObject`, sitemap pertinente e validação no domínio final [S4/S5]. Não usar autoplay. `Article` somente para artigo realmente publicado; organização, autor e palestrante em papéis corretos. Indexação e posição no Google nunca são garantidas.

### Privacidade do visitante

Incorporar um player cria comunicação do navegador com YouTube/Google: ao carregar recursos, podem ser transmitidos IP, dados técnicos e origem da página, além de mecanismos de armazenamento/cookies conforme comportamento do player. A escolha não afeta apenas dados pessoais dentro das palestras.

Recomendação: `youtube-nocookie.com` (modo de privacidade aprimorada), sem autoplay, mínimo de recursos externos, e política de privacidade atualizada. O YouTube documenta limites à personalização nesse modo [S10]; **não promete ausência de conexão, coleta ou tratamento de dados**. Verificar no navegador as requisições e armazenamento antes/depois de reproduzir, requisitos aplicáveis de transparência/consentimento e responsáveis pela política. Não declarar conformidade legal integral apenas pelo domínio nocookie.

**Decisão de produto:** priorizar SEO e carregar o player junto com a página individual, sem exigir clique para inseri-lo. Carregamento automático não significa reprodução automática: manter autoplay desativado. Não carregar todos os players na listagem da biblioteca. Permanece a revisão dos requisitos aplicáveis de privacidade e transparência; a escolha não autoriza contornar eventual exigência legal de consentimento ou criar comportamento diferente só para robôs. A documentação do Google orienta não depender de clique para descobrir o vídeo [S5].

O site atual bloqueia frames/serviços remotos por padrão. Na implementação, a CSP e a política de referências precisarão de ajuste mínimo para os domínios do player realmente necessários, preservando os demais controles. O YouTube exige identificação da origem por Referer e informa erro 153 quando ela falta [S10]; não resolver isso liberando origens indiscriminadamente. Testar vídeos sem permissão de incorporação/restritos, falha do player, link alternativo para YouTube e salto temporal.

Capítulos públicos podem usar `Clip` quando página/player cumprirem requisitos. Não adotar `SeekToAction` só por existir `t=`; avaliar condições próprias. Links da busca usam segmentos aprovados e levam ao player no tempo correto, com fallback externo.

Prévia mantém `noindex`. Indexação real só após publicação autorizada no domínio final e conferência de canonical, robots, sitemap, player e Search Console. Não gerar páginas vazias de tags ou milhares de URLs indexáveis de busca/filtros. Acesso público e mecanismo de busca são separados de autorização para indexar a prévia.

## 7. Inventário e manutenção

- Confirmar canal por ID estável e escopo público de conteúdo longo, excluindo Shorts/chamadas. Paginar uploads pela API oficial, obter metadados e reconciliar IDs/duplicatas [S6]. Consultar futuras lives pela fonte apropriada; amostra de `streams` não comprova completude.
- Relatar contagens: descobertos, elegíveis, excluídos com motivo, fichas criadas, artigos vinculados, transcrições recebidas e vídeos com busca temporal validada. Cobertura de catálogo é diferente de cobertura de fala.
- API/credencial só em processo de importação autorizado, fora do navegador; verificar cotas, custos e políticas atuais de atualização/retenção de metadados e miniaturas. Raspagem frágil não garante completude permanente.
- Legendas visíveis não significam download irrestrito na API: `captions.download` requer permissão de editar legendas [S7]. Planejar entrega autorizada de SRT/VTT ou conexão adequada. Não baixar áudio nem criar transcrições nesta etapa.
- Sincronização idempotente por ID; campos de origem/editoriais separados. Alterar título/descrição no YouTube não sobrescreve artigo ou curadoria humana.
- Privados, não listados, membros e removidos não entram automaticamente. Mudança de privacidade exige revisar ficha, busca, cache e SEO, sem manter cópia pública por inércia.
- Sugestão: atualização diária de metadados, mais revisão antes de eventos, a confirmar. Falhas preservam último estado válido e geram aviso, não apagam o acervo. Nenhuma automação criada agora.
- Confirmação/aprovação pela instância editorial designada, sem aprovação presumida por silêncio. A operação em lote depende de revisão e de política de atualização; transcrições não revisadas não entram no Git público ou índice.

## 8. Etapas e aceite

1. **Plano:** resolver decisões abaixo, aprovar arquitetura, escopo e responsáveis. Sem implementação nesta etapa.
2. **Inventário:** universo autorizado, relação com textos/gravações atuais, duplicatas, datas, palestrantes, tags e lacunas.
3. **Piloto aprovado:** amostra com/sem artigo, com/sem transcrição, sem data conhecida, vários palestrantes, evento futuro e item retirado. Catálogo e busca antes da expansão.
4. **Busca temporal:** transcrição pública revisada, índice estático e referência de consultas/tempos. Testar frases entre segmentos, acentos, aliases, filtros, datas, paginação e remoção.
5. **Cobertura:** importar e verificar todo o universo acordado; medir desempenho real antes de otimizar/adotar semântica.
6. **Revisão/publicação:** prévia e revisão editorial/técnica, segurança e SEO. Merge e produção sob autorização própria.

Aceite mínimo: URLs antigas preservadas; nenhum palestrante/data/artigo inventado; cada ID elegível reconciliado; cobertura de fala explícita; salto temporal correspondente à passagem; resultados de texto levam ao conteúdo correto; ausência, no build, Git público e índice, de dados retirados na revisão, originais não revisados e segredos; player e fallback funcionais, sem autoplay; recuperação e retirada com limites de histórico/cache explícitos; retirada efetiva; filtros/ordenação coerentes; falha honesta do índice; testes negativos e de limites. Piloto não comprova cobertura total.

## 9. Decisões registradas e pendências

**Definido nesta versão:** conteúdo longo, sem Shorts/chamadas; transcrições públicas após limpeza e revisão; frases curtas nos resultados; sem busca privada; serviços/conferências fora deste índice e com fluxo próprio no Pentagrama; reprodução dentro do site; curadoria por instância editorial designada; retorno em 02/02/2027 e palestras às terças, às 20h de Brasília; player carregado inicialmente, sem autoplay; seção pública “Ler transcrição” aprovada. Dados originais sensíveis não são autorizados para publicação por essa decisão.

**Próximos pontos de validação:**

1. Receber uma amostra de legenda exportada por quem tem acesso ao YouTube Studio, com URL/ID do vídeo. A disponibilidade desse acesso foi confirmada pela equipe; a conexão da sessão, o formato exportado e a cobertura de legendas ainda não foram testados. Não pedir credenciais em chat.
2. Validar formato, timestamps, qualidade do português e revisão de dados sensíveis antes de planejar o lote. A amostra não comprova a qualidade/cobertura do canal inteiro.
3. Na etapa técnica autorizada, verificar o player escolhido, requisições/armazenamento e política de privacidade, sem reabrir por preferência a decisão de carregamento inicial.
4. Validar na revisão editorial a regra de recência/data da palestra e fontes dos palestrantes. Atualização diária segue proposta, sem agendamento ativo.

Revisão documental apenas. A aprovação destas decisões não equivale à implementação, merge do PR #8, autorização de produção ou alteração do Pentagrama/YouTube.

## Fontes primárias consultadas em 24/12/2026

- S1. [YouTube: funcionamento da busca](https://support.google.com/youtube/answer/16090438?hl=en). Conteúdo é sinal, não prova de recuperação exaustiva.
- S2. [Transcrições e navegação por fala](https://support.google.com/youtube/answer/15930243?hl=en). Requer legendas disponíveis.
- S3. [Ask YouTube e disponibilidade](https://support.google.com/youtube/answer/16943763?hl=en). Disponibilidade pode mudar.
- S4. [Google: VideoObject, Clip, SeekToAction](https://developers.google.com/search/docs/appearance/structured-data/video). Requisitos não garantem destaque.
- S5. [Google: SEO de vídeos](https://developers.google.com/search/docs/appearance/video). Página indexada não comprova vídeo indexado.
- S6. [YouTube API: uploads do canal](https://developers.google.com/youtube/v3/guides/implementation/videos). Inventário completo ainda não executado.
- S7. [YouTube API: download de legendas](https://developers.google.com/youtube/v3/docs/captions/download). Exige permissão adequada.

- S8. [YouTube Studio: editar e baixar legendas](https://support.google.com/youtube/answer/2734705?hl=en). Download do próprio canal; formato da interface a conferir.
- S9. [Whisper, projeto oficial](https://github.com/openai/whisper) e [opções de saída](https://github.com/openai/whisper/blob/main/whisper/transcribe.py). Reconhecimento multilíngue com formatos temporais, sujeito a erros; nenhum benchmark específico do acervo realizado.
- S10. [YouTube: incorporação e modo de privacidade aprimorada](https://support.google.com/youtube/answer/171780?hl=en). Limites de personalização, timestamps e exigência de Referer; não é garantia de ausência de coleta.

- S11. [Parâmetros do player](https://developers.google.com/youtube/player_parameters) e [IFrame Player API](https://developers.google.com/youtube/iframe_api_reference). Legendas e navegação temporal documentadas; sem interface documentada para incorporar o painel nativo de transcrição.
