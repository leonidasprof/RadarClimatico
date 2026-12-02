# Como atualizar os dados do app a partir do notebook

A fonte oficial das estatísticas de vegetação × temperatura de superfície é o notebook de
referência **Arboris_analise_vegetacao_LST_2021.ipynb** (Google Colab). O app só lê arquivos
gerados por ele.

> Nunca edite números desses arquivos à mão. Se algo estiver errado, rode o notebook de novo.

## Arquivos e onde colocá-los

| Arquivo gerado no Colab | Destino no projeto |
|---|---|
| `arboris-colab.json` | `src/data/arboris-colab.json` |
| `arboris_resumo_estatistico_2021.json` | `src/data/arboris-resumo-estatistico-2021.json` |
| `arboris_grade_recife_verde_temperatura_2021.csv` | `public/data/` (botão "Grade Recife") |
| `arboris_correlacoes_2021.csv` | `public/data/` (botão "Correlações") |
| `arboris_regressao_espacial_2021.csv` | `data/` (card de mitigação: modelo de erro espacial) |
| `arboris_grade_rmr_verde_temperatura_2021.csv`, `arboris_regressoes_2021.csv`, `arboris_moran_2021.csv`, `arboris_cenas_landsat_2021.csv` | `data/notebook_2021/` (procedência) |

Se o ano mudar, os nomes `_2021` mudam também. Os botões de export usam o ano lido do JSON.

## Passo a passo

1. Rode o notebook do início ao fim no Colab, incluindo a célula de exportação
   ("ARBORIS · EXPORTAR OS DADOS DO COLAB PARA O APP"). Confira o resumo impresso: número de
   células, r e inclinação de Recife e da RMR, e "Bairros com dados reais: X de 8". Para ter
   dados reais por bairro, preencha `CAMINHO_BAIRROS` com um GeoJSON de bairros antes de rodar.
2. Baixe os arquivos e copie cada um para o destino da tabela acima, substituindo os atuais.
3. Rode a conferência independente:

   ```bash
   pip install -r scripts/requirements.txt
   python scripts/estatisticas_vegetacao_lst.py
   ```

   Ela grava `data/estatisticas.json` e imprime `confere_notebook=True/False` por indicador.
4. Rode `npm test`. Os testes verificam que o JSON é o export real, que o resumo é da mesma
   execução, que a grade tem o mesmo n da regressão e que os valores fixos antigos não voltaram.
5. Rode `npm run build`, confira a tela "Vegetação × Calor" e faça o commit.

## Estado atual

Dados da execução de **02/12/2026** (Recife: 172 células; RMR: 545 células; 44 cenas Landsat
de 2021; 0 de 8 bairros com dado real).
