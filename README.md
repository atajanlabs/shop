# shop.atajan.org

Рекламный сайт платформы интернет-магазинов. Чистый JavaScript, three.js и Lenis, без фреймворка.

- `scripts/content.mjs`: все тексты на русском и туркменском, контакты.
- `src/shapes.js`: фигуры из кубиков. `src/scene.js`: свет, камера, телефон. `src/main.js`: связь прокрутки со сценой.
- `docs/`: готовая сборка, её отдаёт GitHub Pages из ветки `main`. Руками не менять.

```
npm install
npm run dev      # сайт на http://localhost:5173
npm run build    # собрать docs/, потом закоммитить и отправить
```

`scripts/qr.mjs` пересобирает QR-код, `scripts/screens.mjs` рисует экраны телефона.
