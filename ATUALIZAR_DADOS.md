# Como atualizar os dados do app a partir do notebook

A fonte oficial das estatísticas de vegetação × temperatura de superfície é o notebook
**ProjetoArborisAV1i.ipynb** (Google Colab). O app só lê o arquivo que ele exporta:
`src/data/arboris-colab.json`.

> Nunca edite os números desse JSON à mão. Se algo estiver errado, rode o notebook de novo.

## Passo a passo

1. Abra o notebook no Colab e rode todas as células até o fim (a última célula de análise
   gera `df_recife`, `tab_recife`, `comp_recife`, `df_rmr`, `tab_rmr` e `comp_rmr`).
2. Rode a célula **"ARBORIS · EXPORTAR OS DADOS DO COLAB PARA O APP"**.
   - Confira o resumo impresso: número de células, r e inclinação de Recife e da RMR, e
     "Bairros com dados reais: X de 8".
   - Para ter dados reais por bairro, envie um GeoJSON com os limites dos bairros e preencha
     `CAMINHO_BAIRROS` antes de rodar a célula.
3. O Colab baixa `arboris-colab.json`. Copie-o para `src/data/arboris-colab.json`,
   substituindo o arquivo que está lá.
4. Gere as estatísticas complementares (Spearman, I de Moran) e a conferência com o notebook:

   ```bash
   pip install -r scripts/requirements.txt
   python scripts/estatisticas_vegetacao_lst.py
   ```

   O script grava `data/estatisticas.json` e imprime `confere_notebook=True/False` para cada
   indicador. Se aparecer `False`, investigue antes de publicar.
5. Rode `npm test` e `npm run build`, confira a tela "Vegetação × Calor" e faça o commit dos
   dois arquivos (`src/data/arboris-colab.json` e `data/estatisticas.json`).

## Estado atual

O `src/data/arboris-colab.json` do repositório é **provisório** (`"disponivel": false`):
o arquivo real nunca foi adicionado. Enquanto isso, as telas mostram "—" com o selo
"pendente de validação".
