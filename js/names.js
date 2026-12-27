/* Имена героев и названия игр по кнопке «Предложить». Всё считается на странице, ответы анкеты никуда не уходят.
   Везде порядок языков: русский, английский, украинский */
const LANG = {ru: 0, en: 1, uk: 2};

/* f, m: новые имена; ef, em: окончания, с которыми настоящее имя звучит как из этого мира;
   nick: прозвища; what и where складываются в название игры */
const W = {
  fantasy: {f: 'Элирна Мивелла Тариэль Ноэрин Лиовен Веспера Ильмара Сэллин', m: 'Торвальд Эландор Бромир Каэлин Финдар Умбрар Дорвин Лориан', ef: 'аэль инья ивен иэлла', em: 'рин иэль орн андир',
    nick: 'Два Завтрака|Two Breakfasts|Два Сніданки;Плащ Наизнанку|Inside-Out Cloak|Плащ Навиворіт;Почти Эльф|Almost an Elf|Майже Ельф;Чужая Борода|Borrowed Beard|Чужа Борода;Скрипучий Сапог|Squeaky Boot|Рипучий Чобіт',
    what: 'Ужин|Supper|Вечеря;Последний фонарь|The last lantern|Останній ліхтар;Сто ступенек|A hundred steps|Сто сходинок;Чайник|The teapot|Чайник;Очень тихий рог|A very quiet horn|Дуже тихий ріг;Пропавший четверг|The missing Thursday|Зниклий четвер', where: 'для дракона|for a dragon|для дракона;у говорящего дуба|by the talking oak|біля балакучого дуба;за краем карты|off the edge of the map|за краєм мапи;в башне без дверей|in a tower with no door|у вежі без дверей'},
  space: {f: 'Зориса Келла Астрин Виэра Лумия Нэйра Оксиль Тавия', m: 'Орвекс Зенно Тайрон Кассор Ривальд Джекс Норвин Болто', ef: 'икса овия ея инна', em: 'екс ион ор иус',
    nick: 'Лишний Винт|Spare Screw|Зайвий Гвинт;Левый Скафандр|Left Spacesuit|Лівий Скафандр;Три Кнопки|Three Buttons|Три Кнопки;Мимо Орбиты|Missed the Orbit|Повз Орбіту;Чай в Невесомости|Zero-G Tea|Чай у Невагомості',
    what: 'Почта|Mail|Пошта;Забытый скафандр|A forgotten spacesuit|Забутий скафандр;Булочная|A bakery|Пекарня;Кто-то стучит|Someone is knocking|Хтось стукає;Запасная луна|The spare moon|Запасний місяць;Последний рейс|The last flight|Останній рейс', where: 'на орбите|in orbit|на орбіті;за седьмой планетой|beyond the seventh planet|за сьомою планетою;в хвосте кометы|in a comet’s tail|у хвості комети;на станции «Тихая»|at Quiet Station|на станції «Тиха»'},
  cyber: {f: 'Ринн Нэкса Вайра Юнико Сэйбл Оникс Мико Тэсса', m: 'Гекто Дакс Рэйзор Кайто Вектор Нильс Зиро Орин', ef: 'икс ра ико эйн', em: 'экс он икс оро',
    nick: 'Уже Бегу|On My Way|Вже Біжу;Два Процента|Two Percent|Два Відсотки;Долгая Загрузка|Still Loading|Довге Завантаження;Без Сдачи|No Change|Без Решти;Забытый Пароль|Forgotten Password|Забутий Пароль',
    what: 'Два процента|Two percent|Два відсотки;Ночной курьер|The night courier|Нічний курʼєр;Чужое воспоминание|A borrowed memory|Чужий спогад;Лапша|Noodles|Локшина;Неоновый зонт|The neon umbrella|Неонова парасолька;Кто выключил дождь|Who turned off the rain|Хто вимкнув дощ', where: 'до перезагрузки|before the reboot|до перезавантаження;на сотом этаже|on the hundredth floor|на сотому поверсі;в городе без кнопки «выкл»|in a city with no off switch|у місті без кнопки «вимк»;за последним сервером|behind the last server|за останнім сервером'},
  steam: {f: 'Бриджит Августа Мейбл Клементина Флоренс Гризельда Одетта Уинифред', m: 'Альберт Уголино Корнелиус Персиваль Бартоломью Тиберий Фергюс Огастес', ef: 'етта ильда инда абель', em: 'ерт иус имир оттон',
    nick: 'Без Минуты|A Minute To|Без Хвилини;Лишняя Шестерёнка|One Gear Too Many|Зайва Шестерня;Горячий Чайник|Hot Kettle|Гарячий Чайник;Монокль Набекрень|Crooked Monocle|Монокль Набакир;Большой Вздох|Big Sigh|Велике Зітхання',
    what: 'Чайник|The kettle|Чайник;Двадцать пятый час|The twenty-fifth hour|Двадцять пʼята година;Заводной голубь|The clockwork pigeon|Заводний голуб;Свисток|The whistle|Свисток;Шляпа с трубой|The hat with a chimney|Капелюх із димарем;Упрямая шестерёнка|The stubborn cog|Уперта шестерня', where: 'на полном пару|at full steam|на повній парі;в тринадцатом депо|in depot thirteen|у тринадцятому депо;над облаками|above the clouds|над хмарами;без четверти полночь|at a quarter to midnight|за чверть північ'},
  hero: {f: 'Вольтина Нова Искрелла Аэрия Магнета Спектра Турбина Эхора', m: 'Магнус Вольтар Гравитон Турбо Квантор Бумеранг Титан Радиус', ef: 'елла атрикс омега ива', em: 'атор омен икс ион',
    nick: 'Плащ в Стирке|Cape in the Wash|Плащ у Пранні;Почти Невидимка|Almost Invisible|Майже Невидимка;Полёт по Вторникам|Flies on Tuesdays|Політ по Вівторках;Не Тот Балкон|Wrong Balcony|Не Той Балкон;Маска Задом Наперёд|Mask on Backwards|Маска Задом Наперед',
    what: 'Плащ|The cape|Плащ;Выходной|A day off|Вихідний;Кто украл гравитацию|Who stole gravity|Хто вкрав гравітацію;Стажёры|The interns|Стажери;Суперсила|A superpower|Суперсила;Срочный вызов|An urgent call|Терміновий виклик', where: 'после стирки|after the wash|після прання;на крыше химчистки|on the dry cleaner’s roof|на даху хімчистки;по вторникам|on Tuesdays|по вівторках;без инструкции|with no instructions|без інструкції'},
  detective: {f: 'Агата Хлоя Маргарет Вивьен Беатрис Долорес Гвендолин Ирен', m: 'Эркюль-младший Реджинальд Огюст Монтегю Бэзил Лестер Арчибальд Феликс', ef: 'абель етта анда ина', em: 'ингтон ерик имер ар',
    nick: 'Третья Лупа|Third Magnifier|Третя Лупа;Мокрый Зонт|Wet Umbrella|Мокра Парасолька;Я Так и Знал|Knew It All Along|Так і Знав;Лишняя Улика|One Clue Too Many|Зайвий Доказ;Громкий Шёпот|Loud Whisper|Гучний Шепіт',
    what: 'Дело|The case|Справа;Тринадцатый гость|The thirteenth guest|Тринадцятий гість;Мокрый зонт|The wet umbrella|Мокра парасолька;Полпирога|Half a pie|Пів пирога;Чужая шляпа|Somebody’s hat|Чужий капелюх;Пять алиби|Five alibis|Пʼять алібі', where: 'в пустом купе|in an empty compartment|у порожньому купе;за закрытой дверью|behind a locked door|за зачиненими дверима;на улице Кривой Лампы|on Crooked Lamp Street|на вулиці Кривої Лампи;до первого чая|before the first tea|до першого чаю'},
  pirates: {f: 'Марисоль Изольда Кармелла Росалинда Жоана Тортилья Эсмеральда Бланка', m: 'Эдвард Бартоло Родриго Гаспар Сильвано Мортимер Хуан-Педро Диего', ef: 'исоль арита елла анда', em: 'иго едро арес ино',
    nick: 'Сухие Носки|Dry Socks|Сухі Шкарпетки;Красный Нос|Red Nose|Червоний Ніс;Дырявый Карман|Hole in the Pocket|Дірява Кишеня;Не Туда Плывём|Wrong Way Round|Не Туди Пливемо;Половина Карты|Half a Map|Половина Мапи',
    what: 'Компот|Fruit punch|Компот;Половина карты|Half a map|Половина мапи;Попугай-свидетель|The parrot witness|Папуга-свідок;Сундук|The chest|Скриня;Левый сапог|The left boot|Лівий чобіт;Очень мокрый клад|A very wet treasure|Дуже мокрий скарб', where: 'капитана Наоборот|of Captain Backwards|капітана Навпаки;за Кривым рифом|beyond Crooked Reef|за Кривим рифом;на дне бочки|at the bottom of a barrel|на дні бочки;до прилива|before the tide|до припливу'},
  medieval: {f: 'Алиенора Изабо Матильда Розамунда Годива Эрменгарда Сибилла Аделина', m: 'Готфрид Ричард Вильгельм Ланселин Осберт Гийом Теобальд Роланд', ef: 'игунда олина амунда ильда', em: 'фрид берт мунд иан',
    nick: 'Тупой Меч|Blunt Sword|Тупий Меч;Шлем Наоборот|Backwards Helmet|Шолом Навпаки;Второй Ужин|Second Supper|Друга Вечеря;Конь Сбежал|The Horse Ran Off|Кінь Утік;Громкие Доспехи|Noisy Armour|Гучні Обладунки',
    what: 'Турнир|The tournament|Турнір;Ложка|The spoon|Ложка;Ленивый конь|The lazy horse|Ледачий кінь;Пропавшая корона|The missing crown|Зникла корона;Шут|The jester|Блазень;Сапожник|The cobbler|Швець', where: 'без короля|without a king|без короля;у подъёмного моста|at the drawbridge|біля підйомного мосту;за третьей стеной|behind the third wall|за третьою стіною;к великому пиру|for the great feast|до великого бенкету'},
  western: {f: 'Долли Клементайн Сьерра Джолин Мэйбелл Кассиди Дакота Роуз', m: 'Уайли Джедедайя Хэнк Кольт Монтана Вирджил Бадди Клайд', ef: 'абель олин етта алу', em: 'сон ер ли ок',
    nick: 'Пыльная Шляпа|Dusty Hat|Пилюжний Капелюх;Быстрая Ложка|Fastest Spoon|Швидка Ложка;Седло Набекрень|Crooked Saddle|Сідло Набакир;Кактус в Сапоге|Cactus in the Boot|Кактус у Чоботі;Опять Опоздали|Late Again|Знову Запізнились',
    what: 'Последний дилижанс|The last stagecoach|Останній диліжанс;Поезд|The train|Потяг;Шляпа|The hat|Капелюх;Губная гармошка|The harmonica|Губна гармоніка;Яблочный пирог|The apple pie|Яблучний пиріг;Очень вежливый налёт|A very polite robbery|Дуже ввічливий наліт', where: 'шерифа|of the sheriff|шерифа;на закате|at sunset|на заході сонця;в городке Ни Души|in the town of Nobody Home|у містечку Ні Душі;за Лысым каньоном|beyond Bald Canyon|за Лисим каньйоном'},
  postapo: {f: 'Искра Рэй Сажа Эхо Тундра Вайла Рута Пайпер', m: 'Ржавый Макс Крафт Бункер Дизель Гейгер Рубеж Корд', ef: 'икс ея ра ута', em: 'окс эр ан ик',
    nick: 'Последняя Банка|Last Tin|Остання Банка;Синяя Изолента|Blue Tape|Синя Ізолента;Карта Устарела|The Map Is Out of Date|Мапа Застаріла;Противогаз на Вырост|Oversized Gas Mask|Протигаз на Виріст;Тёплая Батарейка|Warm Battery|Тепла Батарейка',
    what: 'Последняя банка персиков|The last tin of peaches|Остання банка персиків;Теплица|The greenhouse|Теплиця;Радио|The radio|Радіо;Троллейбус|The trolleybus|Тролейбус;Синяя изолента|Blue tape|Синя ізолента;Первый одуванчик|The first dandelion|Перша кульбаба', where: 'за ржавым мостом|beyond the rusty bridge|за іржавим мостом;после большой тишины|after the big silence|після великої тиші;на краю пустоши|at the edge of the wasteland|на краю пустки;в бункере номер ноль|in bunker number zero|у бункері номер нуль'},
  myth: {f: 'Каллиста Эвриала Дафна Хлорида Мелисандра Ариадна Талия Фригга', m: 'Левиос Телемах Эвандр Аргос Филокл Хеймир Орест Протей', ef: 'ала идора окия ития', em: 'иос андр окл ион',
    nick: 'Кривая Амфора|Crooked Amphora|Крива Амфора;Сандалия Жмёт|Tight Sandal|Сандаля Тисне;Любимый Кентавр|Favourite Centaur|Улюблений Кентавр;Молния в Кармане|Lightning in the Pocket|Блискавка в Кишені;Тринадцатый Подвиг|Thirteenth Labour|Тринадцятий Подвиг',
    what: 'Тринадцатый подвиг|The thirteenth labour|Тринадцятий подвиг;Сандалия|The sandal|Сандаля;Обед|Lunch|Обід;Рассеянный оракул|The absent-minded oracle|Неуважний оракул;Кентавр|The centaur|Кентавр;Забытый гром|The forgotten thunder|Забутий грім', where: 'на горе богов|on the mountain of the gods|на горі богів;в лабиринте|in the labyrinth|у лабіринті;для титана|for a titan|для титана;по дороге с Олимпа|on the way down from Olympus|дорогою з Олімпу'},
  sea: {f: 'Коралина Ундина Марелла Нерисса Перла Аквилия Лагуна Тетис', m: 'Нереус Тритос Корвин Марлин Океанос Дельфио Кракен-младший Риф', ef: 'елла иссандра аина урия', em: 'еус ито он алис',
    nick: 'Сухая Ласта|Dry Flipper|Сухий Ласт;Восьмая Перчатка|Eighth Glove|Восьма Рукавичка;Полный Аквариум|Full Aquarium|Повний Акваріум;Пузырь за Пузырём|Bubble After Bubble|Бульбашка за Бульбашкою;Щекотный Кальмар|Ticklish Squid|Лоскітливий Кальмар',
    what: 'Чаепитие|The tea party|Чаювання;Сонный осьминог|The sleepy octopus|Сонний восьминіг;Зонтик|The umbrella|Парасолька;Жемчужина|The pearl|Перлина;Колокол|The bell|Дзвін;Кто выпил прилив|Who drank the tide|Хто випив приплив', where: 'на самом дне|at the very bottom|на самому дні;у старого кита|at the old whale’s|у старого кита;за коралловыми воротами|beyond the coral gate|за кораловою брамою;в затонувшем трамвае|in a sunken tram|у затонулому трамваї'}
};
/* прозвища для любого мира; слева слова из анкеты, при которых такое прозвище предлагаем первым */
const COMMON = `рису|худож|draw|paint|малю=Кисточка за Ухом|Brush Behind the Ear|Пензлик за Вухом
лего|конструк|lego=Лишняя Деталь|One Piece Left Over|Зайва Деталь
кот|кош|cat|кіт=Кошачий Переводчик|Cat Translator|Котячий Перекладач
собак|пёс|щен|dog|песик|цуцен=Чей-то Поводок|Somebody’s Leash|Чийсь Повідець
динозавр|dinosaur=Почти Динозавр|Almost a Dinosaur|Майже Динозавр
муз|пиан|гитар|пое|music|sing|guitar|спів|гітар=Громкая Нота|Loud Note|Гучна Нота
танц|балет|danc=Третья Нога|Third Foot|Третя Нога
чита|книг|book|read|книж=Ещё Страничка|One More Page|Ще Сторінка
кофе|coffee|кав=Второй Кофе|Second Coffee|Друга Кава
готов|пеку|выпеч|кулин|cook|bak|випіч=Большая Ложка|Big Spoon|Велика Ложка
сладк|конфет|шоколад|sweet|chocolate|солодк|цукер=Последняя Конфета|Last Sweet|Остання Цукерка
футбол|футбол|football|soccer=Мяч Улетел|There Goes the Ball|Мʼяч Полетів
спорт|бег|фитнес|йог|sport|run|yoga|біг=Ещё Кружок|One More Lap|Ще Коло
сад|огород|цвет|garden|flower|город|квіт=Говорящий Кактус|Talking Cactus|Балакучий Кактус
машин|авто|car|мотоцикл=Пятое Колесо|Fifth Wheel|Пʼяте Колесо
компьют|програм|код|айти|comput|code|компʼют=Не Та Кнопка|Wrong Button|Не Та Кнопка
путеш|поход|travel|hik|подорож|похід=Компас Врёт|The Compass Lies|Компас Бреше
рыбал|рыб|fish|риб=Вот Такая Рыба|A Fish This Big|Ось Така Риба
спать|сон|соня|sleep|спати=Ещё Пять Минут|Five More Minutes|Ще Пʼять Хвилин
опазд|late|спізн=Уже Выхожу|Just Leaving|Вже Виходжу
теря|забыва|lose|forget|губ|забува=Где Мои Ключи|Where Are My Keys|Де Мої Ключі
шут|смеш|весёл|joke|funny|cheerful|жарт|весел=Смешинка во Рту|Case of the Giggles|Смішинка в Роті
упрям|stubborn|уперт=Ещё Разок|One More Try|Ще Разок
любозн|curious|допитл=Сто Вопросов|A Hundred Questions|Сто Запитань
мечта|dream|мрій=Голова в Облаках|Head in the Clouds|Голова у Хмарах
осторож|careful|обереж=Запасной Зонтик|Spare Umbrella|Запасна Парасолька
хитр|cunning=А Если Подумать|Come to Think of It|А Якщо Подумати
смел|азарт|brave|daring|сміл=Сначала Прыгну|Jump First|Спершу Стрибну
=Левый Носок|Left Sock|Ліва Шкарпетка
=Полтора Плана|A Plan and a Half|Півтора Плана
=Тёплый Свитер|Warm Jumper|Теплий Светр
=Сандалии по Праздникам|Sandals on Holidays|Сандалі на Свята
=Шнурок Развязался|Untied Shoelace|Розвʼязаний Шнурок
=Семь Карманов|Seven Pockets|Сім Кишень
=Сдача Мелочью|Small Change|Решта Дрібними
=Бутерброд Вниз|Butter Side Down|Бутерброд Донизу`.split('\n').map(l => { const [k, v] = l.split('='); return {hook: k && new RegExp('(^|[^\\p{L}])(' + k + ')', 'iu'), v: v.split('|')} });
const EVE = {'Новый год': 'под Новый год|on New Year’s Eve|під Новий рік', 'День рождения': 'с тортом и свечами|with cake and candles|із тортом і свічками'};

const EN = {а: 'a', б: 'b', в: 'v', г: 'g', ґ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', є: 'ye', ю: 'yu', я: 'ya'};
const cap = s => s && s[0].toUpperCase() + s.slice(1);
/* имя из списка на языке анкеты */
const spell = (s, i) => i === 1 ? s.split(/(-)/).map(w => cap([...w.toLowerCase()].map(c => EN[c] ?? c).join(''))).join('') : i === 2 ? s.replace(/и/g, 'і').replace(/И/g, 'І').replace(/э/g, 'е').replace(/Э/g, 'Е').replace(/ы/g, 'и').replace(/ё/g, 'йо') : s;
const split = (s, i) => s.split(';').map(x => x.split('|')[i]);
const mix = a => { a = [...a]; for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [a[j], a[k]] = [a[k], a[j]] } return a };
/* миры анкеты: первый основной. Мир не выбран или вписан свой: берём любой */
const worlds = b => { const w = b.world.pick.filter(k => W[k]); return w.length ? w : mix(Object.keys(W)).slice(0, 1) };

/* корень настоящего имени: Рита → Рит, Вадик → Вад, Александра → Алекс */
function root(name) {
  let s = name.trim().split(/[\s,(]/)[0].toLowerCase().replace(/(очка|ечка|енька|онька|ушка|юша|уша|ик|ка)$/u, (m, x, at) => at > 2 ? '' : m).replace(/[аеёиоуыэюяійьїєa-z]*$/u, m => /[a-z]/.test(m) ? m.replace(/[aeiouy]+$/, '') : '');
  s = s.slice(0, 5).replace(/[аеёиоуыэюяійьїєaeiouy]+$/u, ''); return s.length > 1 ? s : '';
}
/* последние предложения не повторяем, пока есть новые */
const seen = new Set();
const fresh = list => { let x = list.find(v => v && !seen.has(v)); if (!x) { list.forEach(v => seen.delete(v)); x = list.find(Boolean) } seen.add(x); return x };

export function heroName(b, p) {
  const i = /^[a-z]/i.test(p.name.trim()) ? 1 : LANG[b.lang] ?? 0, ws = worlds(b), w = W[ws[0]], she = p.kind === 'Она', he = p.kind === 'Он';
  const others = b.players.filter(x => x !== p).map(x => (x.hero.name || '').toLowerCase()), mine = (p.hero.name || '').trim();
  const free = v => v !== mine && !others.some(o => o && o.endsWith(' ' + v.split(' ').slice(1).join(' ').toLowerCase())) && !others.some(o => o.split(' ')[0] === v.split(' ')[0].toLowerCase());
  /* имя: как просили в анкете */
  const real = p.name.trim().split(/\s+/)[0] || '', base = root(real), keep = p.nameMode === 'Оставить имя как есть', made = p.nameMode === 'Придумать новое имя';
  const ends = [...he ? [] : w.ef.split(' '), ...she ? [] : w.em.split(' ')], list = [...he ? [] : w.f.split(' '), ...she ? [] : w.m.split(' ')];
  const names = keep && real ? [i === 1 ? spell(real, 1) : real] : !made && base ? ends.map(e => cap(i === 1 ? spell(base + e, 1) : base + spell(e, i))) : list.map(n => spell(n, i));
  /* прозвище: сначала то, что подходит человеку, потом мир и общие */
  const about = [p.job, p.hobby, p.love, p.look, p.hero.role, p.hero.item, p.hero.weak, ...p.hero.traits || []].filter(Boolean).join(' '), fits = COMMON.filter(c => c.hook && c.hook.test(about)).map(c => c.v[i]);
  const nicks = [...mix(fits), ...mix([...ws.flatMap(k => split(W[k].nick, i)), ...COMMON.filter(c => !c.hook).map(c => c.v[i])])], order = mix(names);
  return fresh([...nicks.map((x, j) => order[j % order.length] + ' ' + x), ...order.flatMap(n => mix(nicks).map(x => n + ' ' + x))].filter(free)) || mine;
}

export function gameTitle(b, now = '') {
  const i = LANG[b.lang] ?? 0, ws = worlds(b), eve = EVE[b.event.occasion], where = [...ws.flatMap(k => split(W[k].where, i)), ...eve ? [eve.split('|')[i]] : []];
  const what = split(W[ws[0]].what, i);
  return fresh(mix(what.flatMap(a => where.map(x => a + ' ' + x))).filter(t => t !== now.trim()));
}
