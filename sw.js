name: moex-data
on:
  schedule:
    - cron: '*/10 * * * *'        # каждые 10 минут
  workflow_dispatch:             # и вручную (вкладка Actions)
permissions:
  contents: write
jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Скачиваем свечи и цены с MOEX
        run: |
          mkdir -p data
          FROM_H=$(date -u -d '5 days ago' +%F)
          FROM_D=$(date -u -d '400 days ago' +%F)
          for SEC in MTSS SBER LKOH GAZP YDEX; do
            curl -sf "https://iss.moex.com/iss/engines/stock/markets/shares/boards/TQBR/securities/${SEC}/candles.json?interval=60&from=${FROM_H}&iss.only=candles" > data/${SEC}-1h.json || true
            curl -sf "https://iss.moex.com/iss/engines/stock/markets/shares/boards/TQBR/securities/${SEC}/candles.json?interval=24&from=${FROM_D}&iss.only=candles" > data/${SEC}-1d.json || true
          done
          curl -sf "https://iss.moex.com/iss/engines/stock/markets/shares/boards/TQBR/securities.json?iss.only=marketdata" > data/last.json || true
          curl -sf "https://iss.moex.com/iss/engines/stock/markets/shares/boards/TQBR/securities.json?iss.only=securities&securities.columns=SECID,SHORTNAME" > data/tickers.json || true
      - name: Публикуем данные
        run: |
          git config user.name "data-bot"
          git config user.email "bot@users.noreply.github.com"
          git add data
          git commit -m "data: $(date -u +'%Y-%m-%d %H:%M UTC')" || exit 0
          git push
