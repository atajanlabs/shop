// Все тексты сайта. После правки: npm run build
export const contacts = {
  telegram: 'https://t.me/annaberdi_yev',
  whatsapp: 'https://wa.me/99361581860',
  phone: '+993 61 58 18 60',
  tel: '+99361581860',
  email: 'info@atajan.org',
}

// текст, x, y, глубина, ответ продавца
const place = [
  [0.7, 1.25, 3.4], [1.9, -0.1, 1.6], [0.2, -0.95, 0.4], [1.7, 0.85, -1.6], [-0.2, 0.35, -2.8],
  [2.3, -0.6, -4.6], [0.6, 1.2, -6], [2.0, 0.2, -7.6], [0, -0.5, -9], [2.3, 1.1, -10.6],
]
const chat = (lines) => lines.map(([text, own], i) => [text, ...place[i], own ? 1 : 0])

export const pages = {
  ru: {
    path: '/', file: 'index.html', lang: 'ru', locale: 'ru_RU',
    title: 'Интернет-магазин для продавцов одежды и косметики в Ашхабаде | shop.atajan.org',
    description: 'Свой интернет-магазин по одной ссылке: цены в манатах, русский и туркменский, оплата при получении, заказы в телефоне. Делает Атаджан Аннабердиев, Ашхабад.',
    skip: 'К содержанию',
    nav: [['#chats', 'Как работает'], ['#features', 'Возможности'], ['#contact', 'Контакт']],
    h1: ['Торговая', 'точка'],
    lead: 'Интернет-магазин для тех, кто продаёт одежду и косметику в соцсетях. Покупатель открывает ссылку и заказывает сам, а вам приходит готовый заказ.',
    now: ['сейчас:', 'готовим запуск в Ашхабаде'],
    ask: 'Открыть магазин', look: 'Как это работает',
    chats: ['Сейчас магазин живёт в переписке', 'Цена, размер, наличие. Одни и те же вопросы каждый день, а заказ теряется между сообщениями.'],
    bubbles: chat([['Здравствуйте, сколько стоит?'], ['M ölçegi barmy?'], ['Есть, 480', 1], ['Доставка есть?'], ['А в чёрном?'], ['Bahasy näçe?'], ['Сейчас посмотрю', 1], ['Ещё в наличии?'], ['Картой можно?'], ['Куда подъехать?']]),
    shelf: ['Товары встают на полку', 'У каждого есть фото, цена в манатах, размер или оттенок и остаток. Последнюю вещь не купят двое.'],
    tags: [['Платье с поясом', '480 TMT', 'осталось 3'], ['Сумка', '350 TMT', 'в наличии'], ['Духи, 50 мл', '290 TMT', 'в наличии'], ['Помада, оттенок 02', '85 TMT', 'осталась 1']],
    buyer: ['Покупатель заказывает сам', ['Открывает ссылку. Скачивать приложение и регистрироваться не нужно.', 'Выбирает доставку или самовывоз, наличные или терминал.', 'Видит на странице заказа, что с ним сейчас.']],
    seller: ['Вам приходит готовый заказ', 'Имя, телефон, адрес, товары и сумма на одном экране. Позвонили, нажали «Принять», собрали. Остатки считаются сами.'],
    code: ['Весь магазин в одном квадрате', 'У каждого магазина свой QR-код. Поставьте его на пакет, визитку или витрину.', 'Этот код настоящий: наведите камеру, и сайт откроется в телефоне.'],
    features: ['Что уже умеет', [
      ['Два языка', 'Туркменский и русский, у витрины и у кабинета.'],
      ['Всё с телефона', 'Товары, цены, остатки и заказы. Компьютер не нужен.'],
      ['Оплата при получении', 'Наличные или терминал. Онлайн-оплаты пока нет.'],
      ['Доставка и самовывоз', 'Одна цена, бесплатно от суммы или по договорённости.'],
      ['Ваш вид', 'Логотип, баннер и цвет кнопок.'],
      ['Честная витрина', 'Данные продавца и условия возврата видны до заказа.'],
    ]],
    end: ['Откройте свою точку', 'Платформу делаю я, Атаджан Аннабердиев, full-stack разработчик из Ашхабада. Напишите, чтобы открыть магазин одним из первых или заказать собственный сайт.'],
    write: 'Написать в Telegram', works: 'Другие мои работы',
    note: 'Магазин, товары и заказы на экранах вымышлены для примера.',
    owner: 'Атаджан Аннабердиев',
  },
  tk: {
    path: '/tk/', file: 'tk/index.html', lang: 'tk', locale: 'tk_TM',
    title: 'Aşgabatda egin-eşik we kosmetika satyjylary üçin onlaýn dükan | shop.atajan.org',
    description: 'Bir salgylanmada öz onlaýn dükanyňyz: bahalar manatda, türkmen we rus dilleri, alanda töleg, sargytlar telefonda. Döredýän Atajan Annaberdiyev, Aşgabat.',
    skip: 'Mazmunyna geç',
    nav: [['#chats', 'Nähili işleýär'], ['#features', 'Mümkinçilikler'], ['#contact', 'Aragatnaşyk']],
    h1: ['Öz', 'dükanyňyz'],
    lead: 'Egin-eşigi we kosmetikany sosial ulgamlarda satýanlar üçin onlaýn dükan. Alyjy salgylanmany açyp, özi sargyt edýär, size bolsa taýýar sargyt gelýär.',
    now: ['häzir:', 'Aşgabatda işe girizmäge taýýarlanýarys'],
    ask: 'Dükan açmak', look: 'Nähili işleýär',
    chats: ['Häzir dükanyňyz ýazyşmalarda', 'Bahasy, ölçegi, barlygy. Her gün şol bir soraglar, sargyt bolsa habarlaryň arasynda ýitýär.'],
    bubbles: chat([['Salam, bahasy näçe?'], ['M ölçegi barmy?'], ['Bar, 480', 1], ['Eltip berýärsiňizmi?'], ['Garasy barmy?'], ['Сколько стоит?'], ['Häzir seredeýin', 1], ['Entek barmy?'], ['Kart bilen bolýarmy?'], ['Salgyňyz nirede?']]),
    shelf: ['Harytlar tekjä düzülýär', 'Her harydyň suraty, manatda bahasy, ölçegi ýa-da öwüşgini we galyndysy bar. Soňky harydy iki adam satyn almaz.'],
    tags: [['Guşakly köýnek', '480 TMT', '3 sany galdy'], ['Sumka', '350 TMT', 'bar'], ['Atyr, 50 ml', '290 TMT', 'bar'], ['Pomada, öwüşgini 02', '85 TMT', '1 sany galdy']],
    buyer: ['Alyjy özi sargyt edýär', ['Salgylanmany açýar. Programma ýüklemek we hasaba durmak gerek däl.', 'Eltip bermegi ýa-da özi alyp gitmegi, nagt ýa-da terminaly saýlaýar.', 'Sargydyň sahypasynda onuň ýagdaýyny görýär.']],
    seller: ['Size taýýar sargyt gelýär', 'Ady, telefony, salgysy, harytlar we möçberi bir ekranda. Jaň etdiňiz, «Kabul et» düwmesine basdyňyz, taýýarladyňyz. Galyndy özi hasaplanýar.'],
    code: ['Tutuş dükan bir inedördülde', 'Her dükanyň öz QR-kody bar. Ony bukja, wizit kartyna ýa-da witrina goýuň.', 'Bu kod hakyky: kamerany tutuň, saýt telefonda açylar.'],
    features: ['Eýýäm näme edip bilýär', [
      ['Iki dil', 'Türkmen we rus dilleri, dükanda hem, kabinetde hem.'],
      ['Hemmesi telefondan', 'Harytlar, bahalar, galyndy we sargytlar. Kompýuter gerek däl.'],
      ['Alanda töleg', 'Nagt ýa-da terminal. Onlaýn töleg entek ýok.'],
      ['Eltip bermek we özi alyp gitmek', 'Bir baha, belli möçberden mugt ýa-da ylalaşyk boýunça.'],
      ['Öz görnüşiňiz', 'Logotip, banner we düwmeleriň reňki.'],
      ['Açyk maglumat', 'Satyjynyň maglumatlary we yzyna gaýtarmagyň şertleri sargytdan öň görünýär.'],
    ]],
    end: ['Öz dükanyňyzy açyň', 'Platformany men, Aşgabatly full-stack programmist Atajan Annaberdiyev döredýärin. Ilkinjileriň biri bolup dükan açmak ýa-da öz saýtyňyzy sargyt etmek üçin ýazyň.'],
    write: 'Telegramda ýazyň', works: 'Beýleki işlerim',
    note: 'Ekranlardaky dükan, harytlar we sargytlar mysal üçin oýlanyp tapyldy.',
    owner: 'Atajan Annaberdiyev',
  },
}
