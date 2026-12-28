/* Имена героев и названия игр по кнопке «Предложить». Всё считается на странице, ответы анкеты никуда не уходят.
   Везде порядок языков: русский, английский, украинский */
const LANG = {ru: 0, en: 1, uk: 2};

/* f, m: новые имена; ef, em: окончания, с которыми настоящее имя звучит как из этого мира;
   noun: род (c живое, мужской), слово и «без чего» по-русски и по-украински, английское; nick: готовые прозвища;
   what и where складываются в название игры */
const W = {
  fantasy: {f: 'Элирна Мивелла Тариэль Ноэрин Лиовен Веспера Ильмара Сэллин', m: 'Торвальд Эландор Бромир Каэлин Финдар Умбрар Дорвин Лориан', ef: 'аэль инья ивен иэлла аэла эниэль иэнна алинда олинн аурин ариэтта', em: 'рин иэль орн андир адор аэлон ибор омир элиан ундир амир',
    noun: 'm Плащ Плаща Плащ Плаща Cloak;m Фонарь Фонаря Ліхтар Ліхтаря Lantern;f Мантия Мантии Мантія Мантії Robe;c Гном Гнома Гном Гнома Gnome;c Филин Филина Пугач Пугача Owl',
    nick: 'Два Завтрака|Two Breakfasts|Два Сніданки;Плащ Наизнанку|Inside-Out Cloak|Плащ Навиворіт;Почти Эльф|Almost an Elf|Майже Ельф;Чужая Борода|Borrowed Beard|Чужа Борода;Скрипучий Сапог|Squeaky Boot|Рипучий Чобіт',
    what: 'Ужин|Supper|Вечеря;Последний фонарь|The last lantern|Останній ліхтар;Сто ступенек|A hundred steps|Сто сходинок;Чайник|The teapot|Чайник;Очень тихий рог|A very quiet horn|Дуже тихий ріг;Пропавший четверг|The missing Thursday|Зниклий четвер', where: 'для дракона|for a dragon|для дракона;у говорящего дуба|by the talking oak|біля балакучого дуба;за краем карты|off the edge of the map|за краєм мапи;в башне без дверей|in a tower with no door|у вежі без дверей'},
  space: {f: 'Зориса Келла Астрин Виэра Лумия Нэйра Оксиль Тавия', m: 'Орвекс Зенно Тайрон Кассор Ривальд Джекс Норвин Болто', ef: 'икса овия ея инна ория антия исса элара орис анта эйра', em: 'екс ион ор иус арис экрон имус онакс эвон ортан ирис',
    noun: 'm Скафандр Скафандра Скафандр Скафандра Spacesuit;f Антенна Антенны Антена Антени Antenna;f Ракета Ракеты Ракета Ракети Rocket;c Марсианин Марсианина Марсіянин Марсіянина Martian;c Робот Робота Робот Робота Robot',
    nick: 'Лишний Винт|Spare Screw|Зайвий Гвинт;Левый Скафандр|Left Spacesuit|Лівий Скафандр;Три Кнопки|Three Buttons|Три Кнопки;Мимо Орбиты|Missed the Orbit|Повз Орбіту;Чай в Невесомости|Zero-G Tea|Чай у Невагомості',
    what: 'Почта|Mail|Пошта;Забытый скафандр|A forgotten spacesuit|Забутий скафандр;Булочная|A bakery|Пекарня;Кто-то стучит|Someone is knocking|Хтось стукає;Запасная луна|The spare moon|Запасний місяць;Последний рейс|The last flight|Останній рейс', where: 'на орбите|in orbit|на орбіті;за седьмой планетой|beyond the seventh planet|за сьомою планетою;в хвосте кометы|in a comet’s tail|у хвості комети;на станции «Тихая»|at Quiet Station|на станції «Тиха»'},
  cyber: {f: 'Ринн Нэкса Вайра Юнико Сэйбл Оникс Мико Тэсса', m: 'Гекто Дакс Рэйзор Кайто Вектор Нильс Зиро Орин', ef: 'икс ра ико эйн экса ари онэ итрон ая эва ами', em: 'экс он икс оро этро акс инт эйрон умо атрон ирэй',
    noun: 'f Кнопка Кнопки Кнопка Кнопки Button;m Провод Провода Дріт Дроту Wire;m Модем Модема Модем Модема Modem;c Дрон Дрона Дрон Дрона Drone;c Голограмм Голограмма Голограм Голограма Hologram',
    nick: 'Уже Бегу|On My Way|Вже Біжу;Два Процента|Two Percent|Два Відсотки;Долгая Загрузка|Still Loading|Довге Завантаження;Без Сдачи|No Change|Без Решти;Забытый Пароль|Forgotten Password|Забутий Пароль',
    what: 'Два процента|Two percent|Два відсотки;Ночной курьер|The night courier|Нічний курʼєр;Чужое воспоминание|A borrowed memory|Чужий спогад;Лапша|Noodles|Локшина;Неоновый зонт|The neon umbrella|Неонова парасолька;Кто выключил дождь|Who turned off the rain|Хто вимкнув дощ', where: 'до перезагрузки|before the reboot|до перезавантаження;на сотом этаже|on the hundredth floor|на сотому поверсі;в городе без кнопки «выкл»|in a city with no off switch|у місті без кнопки «вимк»;за последним сервером|behind the last server|за останнім сервером'},
  steam: {f: 'Бриджит Августа Мейбл Клементина Флоренс Гризельда Одетта Уинифред', m: 'Альберт Уголино Корнелиус Персиваль Бартоломью Тиберий Фергюс Огастес', ef: 'етта ильда инда абель ибель оретта изия эльда ифред аделла осина', em: 'ерт иус имир оттон альд орий ерсон анс ибальд ифер огаст',
    noun: 'f Шестерня Шестерни Шестерня Шестерні Cog;m Цилиндр Цилиндра Циліндр Циліндра Top_Hat;m Монокль Монокля Монокль Монокля Monocle;f Труба Трубы Труба Труби Chimney;c Голубь Голубя Голуб Голуба Pigeon',
    nick: 'Без Минуты|A Minute To|Без Хвилини;Лишняя Шестерёнка|One Gear Too Many|Зайва Шестерня;Горячий Чайник|Hot Kettle|Гарячий Чайник;Монокль Набекрень|Crooked Monocle|Монокль Набакир;Большой Вздох|Big Sigh|Велике Зітхання',
    what: 'Чайник|The kettle|Чайник;Двадцать пятый час|The twenty-fifth hour|Двадцять пʼята година;Заводной голубь|The clockwork pigeon|Заводний голуб;Свисток|The whistle|Свисток;Шляпа с трубой|The hat with a chimney|Капелюх із димарем;Упрямая шестерёнка|The stubborn cog|Уперта шестерня', where: 'на полном пару|at full steam|на повній парі;в тринадцатом депо|in depot thirteen|у тринадцятому депо;над облаками|above the clouds|над хмарами;без четверти полночь|at a quarter to midnight|за чверть північ'},
  hero: {f: 'Вольтина Нова Искрелла Аэрия Магнета Спектра Турбина Эхора', m: 'Магнус Вольтар Гравитон Турбо Квантор Бумеранг Титан Радиус', ef: 'елла атрикс омега ива ория энтра икса аура эвра илона исса', em: 'атор омен икс ион ектор ангер ивер имус отрон айзер икор',
    noun: 'm Плащ Плаща Плащ Плаща Cape;f Маска Маски Маска Маски Mask;f Молния Молнии Блискавка Блискавки Lightning_Bolt;c Комар Комара Комар Комара Mosquito;c Хомяк Хомяка Хомʼяк Хомʼяка Hamster',
    nick: 'Плащ в Стирке|Cape in the Wash|Плащ у Пранні;Почти Невидимка|Almost Invisible|Майже Невидимка;Полёт по Вторникам|Flies on Tuesdays|Політ по Вівторках;Не Тот Балкон|Wrong Balcony|Не Той Балкон;Маска Задом Наперёд|Mask on Backwards|Маска Задом Наперед',
    what: 'Плащ|The cape|Плащ;Выходной|A day off|Вихідний;Кто украл гравитацию|Who stole gravity|Хто вкрав гравітацію;Стажёры|The interns|Стажери;Суперсила|A superpower|Суперсила;Срочный вызов|An urgent call|Терміновий виклик', where: 'после стирки|after the wash|після прання;на крыше химчистки|on the dry cleaner’s roof|на даху хімчистки;по вторникам|on Tuesdays|по вівторках;без инструкции|with no instructions|без інструкції'},
  detective: {f: 'Агата Хлоя Маргарет Вивьен Беатрис Долорес Гвендолин Ирен', m: 'Эркюль-младший Реджинальд Огюст Монтегю Бэзил Лестер Арчибальд Феликс', ef: 'абель етта анда ина агата илия иса оринда елла изабет уэлла', em: 'ингтон ерик имер ар ерман огаст имон ард евиль анд ильям',
    noun: 'f Лупа Лупы Лупа Лупи Magnifier;m Блокнот Блокнота Блокнот Блокнота Notebook;f Трубка Трубки Люлька Люльки Pipe;c Сыч Сыча Сич Сича Owlet;c Бульдог Бульдога Бульдог Бульдога Bulldog',
    nick: 'Третья Лупа|Third Magnifier|Третя Лупа;Мокрый Зонт|Wet Umbrella|Мокра Парасолька;Я Так и Знал|Knew It All Along|Так і Знав;Лишняя Улика|One Clue Too Many|Зайвий Доказ;Громкий Шёпот|Loud Whisper|Гучний Шепіт',
    what: 'Дело|The case|Справа;Тринадцатый гость|The thirteenth guest|Тринадцятий гість;Мокрый зонт|The wet umbrella|Мокра парасолька;Полпирога|Half a pie|Пів пирога;Чужая шляпа|Somebody’s hat|Чужий капелюх;Пять алиби|Five alibis|Пʼять алібі', where: 'в пустом купе|in an empty compartment|у порожньому купе;за закрытой дверью|behind a locked door|за зачиненими дверима;на улице Кривой Лампы|on Crooked Lamp Street|на вулиці Кривої Лампи;до первого чая|before the first tea|до першого чаю'},
  pirates: {f: 'Марисоль Изольда Кармелла Росалинда Жоана Тортилья Эсмеральда Бланка', m: 'Эдвард Бартоло Родриго Гаспар Сильвано Мортимер Хуан-Педро Диего', ef: 'исоль арита елла анда эта ильда аэла осита алита ория инда', em: 'иго едро арес ино ильо андо орио анчо ель ульф усто',
    noun: 'm Якорь Якоря Якір Якоря Anchor;m Компас Компаса Компас Компаса Compass;f Бочка Бочки Діжка Діжки Barrel;c Попугай Попугая Папуга Папуги Parrot;c Краб Краба Краб Краба Crab',
    nick: 'Сухие Носки|Dry Socks|Сухі Шкарпетки;Красный Нос|Red Nose|Червоний Ніс;Дырявый Карман|Hole in the Pocket|Дірява Кишеня;Не Туда Плывём|Wrong Way Round|Не Туди Пливемо;Половина Карты|Half a Map|Половина Мапи',
    what: 'Компот|Fruit punch|Компот;Половина карты|Half a map|Половина мапи;Попугай-свидетель|The parrot witness|Папуга-свідок;Сундук|The chest|Скриня;Левый сапог|The left boot|Лівий чобіт;Очень мокрый клад|A very wet treasure|Дуже мокрий скарб', where: 'капитана Наоборот|of Captain Backwards|капітана Навпаки;за Кривым рифом|beyond Crooked Reef|за Кривим рифом;на дне бочки|at the bottom of a barrel|на дні бочки;до прилива|before the tide|до припливу'},
  medieval: {f: 'Алиенора Изабо Матильда Розамунда Годива Эрменгарда Сибилла Аделина', m: 'Готфрид Ричард Вильгельм Ланселин Осберт Гийом Теобальд Роланд', ef: 'игунда олина амунда ильда енгарда абель илия эсса унда алейна отея', em: 'фрид берт мунд иан альф гар обальд имар овик ульф ерих',
    noun: 'm Шлем Шлема Шолом Шолома Helmet;m Щит Щита Щит Щита Shield;f Кольчуга Кольчуги Кольчуга Кольчуги Chainmail;c Конь Коня Кінь Коня Horse;c Сокол Сокола Сокіл Сокола Falcon',
    nick: 'Тупой Меч|Blunt Sword|Тупий Меч;Шлем Наоборот|Backwards Helmet|Шолом Навпаки;Второй Ужин|Second Supper|Друга Вечеря;Конь Сбежал|The Horse Ran Off|Кінь Утік;Громкие Доспехи|Noisy Armour|Гучні Обладунки',
    what: 'Турнир|The tournament|Турнір;Ложка|The spoon|Ложка;Ленивый конь|The lazy horse|Ледачий кінь;Пропавшая корона|The missing crown|Зникла корона;Шут|The jester|Блазень;Сапожник|The cobbler|Швець', where: 'без короля|without a king|без короля;у подъёмного моста|at the drawbridge|біля підйомного мосту;за третьей стеной|behind the third wall|за третьою стіною;к великому пиру|for the great feast|до великого бенкету'},
  western: {f: 'Долли Клементайн Сьерра Джолин Мэйбелл Кассиди Дакота Роуз', m: 'Уайли Джедедайя Хэнк Кольт Монтана Вирджил Бадди Клайд', ef: 'абель олин етта алу анна исса элла ина ори эйн аса', em: 'сон ер ли ок екс тон ерд итт адо оун ей',
    noun: 'm Кактус Кактуса Кактус Кактуса Cactus;f Подкова Подковы Підкова Підкови Horseshoe;n Седло Седла Сідло Сідла Saddle;c Койот Койота Койот Койота Coyote;c Мустанг Мустанга Мустанг Мустанга Mustang',
    nick: 'Пыльная Шляпа|Dusty Hat|Пилюжний Капелюх;Быстрая Ложка|Fastest Spoon|Швидка Ложка;Седло Набекрень|Crooked Saddle|Сідло Набакир;Кактус в Сапоге|Cactus in the Boot|Кактус у Чоботі;Опять Опоздали|Late Again|Знову Запізнились',
    what: 'Последний дилижанс|The last stagecoach|Останній диліжанс;Поезд|The train|Потяг;Шляпа|The hat|Капелюх;Губная гармошка|The harmonica|Губна гармоніка;Яблочный пирог|The apple pie|Яблучний пиріг;Очень вежливый налёт|A very polite robbery|Дуже ввічливий наліт', where: 'шерифа|of the sheriff|шерифа;на закате|at sunset|на заході сонця;в городке Ни Души|in the town of Nobody Home|у містечку Ні Душі;за Лысым каньоном|beyond Bald Canyon|за Лисим каньйоном'},
  postapo: {f: 'Искра Рэй Сажа Эхо Тундра Вайла Рута Пайпер', m: 'Ржавый Макс Крафт Бункер Дизель Гейгер Рубеж Корд', ef: 'икс ея ра ута анна ива орка эха ила уна айя', em: 'окс эр ан ик ер он ус ейк атор имер укс',
    noun: 'm Фонарик Фонарика Ліхтарик Ліхтарика Torch;f Рация Рации Рація Рації Radio;f Банка Банки Банка Банки Tin;c Таракан Таракана Тарган Таргана Cockroach;c Ворон Ворона Крук Крука Raven',
    nick: 'Последняя Банка|Last Tin|Остання Банка;Синяя Изолента|Blue Tape|Синя Ізолента;Карта Устарела|The Map Is Out of Date|Мапа Застаріла;Противогаз на Вырост|Oversized Gas Mask|Протигаз на Виріст;Тёплая Батарейка|Warm Battery|Тепла Батарейка',
    what: 'Последняя банка персиков|The last tin of peaches|Остання банка персиків;Теплица|The greenhouse|Теплиця;Радио|The radio|Радіо;Троллейбус|The trolleybus|Тролейбус;Синяя изолента|Blue tape|Синя ізолента;Первый одуванчик|The first dandelion|Перша кульбаба', where: 'за ржавым мостом|beyond the rusty bridge|за іржавим мостом;после большой тишины|after the big silence|після великої тиші;на краю пустоши|at the edge of the wasteland|на краю пустки;в бункере номер ноль|in bunker number zero|у бункері номер нуль'},
  myth: {f: 'Каллиста Эвриала Дафна Хлорида Мелисандра Ариадна Талия Фригга', m: 'Левиос Телемах Эвандр Аргос Филокл Хеймир Орест Протей', ef: 'ала идора окия ития анта ефона иада эрия истея оника алия', em: 'иос андр окл ион исей омах агор ипп ефей икл еон',
    noun: 'f Лира Лиры Ліра Ліри Lyre;f Амфора Амфоры Амфора Амфори Amphora;m Венок Венка Вінок Вінка Wreath;c Кентавр Кентавра Кентавр Кентавра Centaur;c Грифон Грифона Грифон Грифона Griffin',
    nick: 'Кривая Амфора|Crooked Amphora|Крива Амфора;Сандалия Жмёт|Tight Sandal|Сандаля Тисне;Любимый Кентавр|Favourite Centaur|Улюблений Кентавр;Молния в Кармане|Lightning in the Pocket|Блискавка в Кишені;Тринадцатый Подвиг|Thirteenth Labour|Тринадцятий Подвиг',
    what: 'Тринадцатый подвиг|The thirteenth labour|Тринадцятий подвиг;Сандалия|The sandal|Сандаля;Обед|Lunch|Обід;Рассеянный оракул|The absent-minded oracle|Неуважний оракул;Кентавр|The centaur|Кентавр;Забытый гром|The forgotten thunder|Забутий грім', where: 'на горе богов|on the mountain of the gods|на горі богів;в лабиринте|in the labyrinth|у лабіринті;для титана|for a titan|для титана;по дороге с Олимпа|on the way down from Olympus|дорогою з Олімпу'},
  sea: {f: 'Коралина Ундина Марелла Нерисса Перла Аквилия Лагуна Тетис', m: 'Нереус Тритос Корвин Марлин Океанос Дельфио Кракен-младший Риф', ef: 'елла иссандра аина урия алина эрия орина илла анэя уэлла осса', em: 'еус ито он алис елиус анто ирий овен ариэль урон ими',
    noun: 'f Ракушка Ракушки Мушля Мушлі Seashell;f Ласта Ласты Ласта Ласти Flipper;m Гарпун Гарпуна Гарпун Гарпуна Harpoon;c Кальмар Кальмара Кальмар Кальмара Squid;c Пингвин Пингвина Пінгвін Пінгвіна Penguin',
    nick: 'Сухая Ласта|Dry Flipper|Сухий Ласт;Восьмая Перчатка|Eighth Glove|Восьма Рукавичка;Полный Аквариум|Full Aquarium|Повний Акваріум;Пузырь за Пузырём|Bubble After Bubble|Бульбашка за Бульбашкою;Щекотный Кальмар|Ticklish Squid|Лоскітливий Кальмар',
    what: 'Чаепитие|The tea party|Чаювання;Сонный осьминог|The sleepy octopus|Сонний восьминіг;Зонтик|The umbrella|Парасолька;Жемчужина|The pearl|Перлина;Колокол|The bell|Дзвін;Кто выпил прилив|Who drank the tide|Хто випив приплив', where: 'на самом дне|at the very bottom|на самому дні;у старого кита|at the old whale’s|у старого кита;за коралловыми воротами|beyond the coral gate|за кораловою брамою;в затонувшем трамвае|in a sunken tram|у затонулому трамваї'}
};
/* прозвища для любого мира; слева слова из анкеты, при которых такое прозвище предлагаем первым */
const COMMON = `рису|худож|draw|paint|малю=Кисточка за Ухом|Brush Behind the Ear|Пензлик за Вухом;Клякса на Носу|Paint on the Nose|Пляма на Носі;Седьмой Карандаш|Seventh Pencil|Сьомий Олівець;Жёлтые Пальцы|Yellow Fingers|Жовті Пальці
лего|конструк|lego=Лишняя Деталь|One Piece Left Over|Зайва Деталь;Башня до Потолка|Tower to the Ceiling|Вежа до Стелі;Кубик под Пяткой|Brick Under the Heel|Кубик під Пʼяткою
кот|кош|cat|кіт=Кошачий Переводчик|Cat Translator|Котячий Перекладач;Шерсть на Свитере|Fur on the Jumper|Шерсть на Светрі;Девятая Жизнь|Ninth Life|Девʼяте Життя;Мурлычет Первым|Purrs First|Мурчить Першим
собак|пёс|щен|dog|песик|цуцен=Чей-то Поводок|Somebody’s Leash|Чийсь Повідець;Мокрый Нос|Wet Nose|Мокрий Ніс;Палка Туда и Обратно|There and Back Stick|Палиця Туди й Назад
динозавр|dinosaur=Почти Динозавр|Almost a Dinosaur|Майже Динозавр
муз|пиан|гитар|пое|music|sing|guitar|спів|гітар=Громкая Нота|Loud Note|Гучна Нота;Пятая Струна|Fifth String|Пʼята Струна;Бис по Просьбе Себя|Encore by Own Request|Біс на Власне Прохання;Фальшивый Барабан|Off-Key Drum|Фальшивий Барабан
танц|балет|danc=Третья Нога|Third Foot|Третя Нога;Вальс с Табуреткой|Waltz with a Stool|Вальс із Табуреткою;Носок на Паркете|Sock on the Parquet|Шкарпетка на Паркеті
чита|книг|book|read|книж=Ещё Страничка|One More Page|Ще Сторінка;Фонарик под Одеялом|Torch Under the Blanket|Ліхтарик під Ковдрою;Закладка из Фантика|Sweet-Wrapper Bookmark|Закладка з Фантика
кофе|coffee|кав=Второй Кофе|Second Coffee|Друга Кава
готов|пеку|выпеч|кулин|cook|bak|випіч=Большая Ложка|Big Spoon|Велика Ложка;Щепотка Соли|Pinch of Salt|Дрібка Солі;Мука на Щеке|Flour on the Cheek|Борошно на Щоці;Добавка для Всех|Seconds for Everyone|Добавка для Всіх;Седьмая Кастрюля|Seventh Saucepan|Сьома Каструля;Подгоревший Край|Burnt Edge|Підгорілий Край
сладк|конфет|шоколад|sweet|chocolate|солодк|цукер=Последняя Конфета|Last Sweet|Остання Цукерка
футбол|футбол|football|soccer=Мяч Улетел|There Goes the Ball|Мʼяч Полетів
спорт|бег|фитнес|йог|sport|run|yoga|біг=Ещё Кружок|One More Lap|Ще Коло;Свисток в Кармане|Whistle in the Pocket|Свисток у Кишені;Старт без Команды|False Start|Старт без Команди
сад|огород|цвет|garden|flower|город|квіт=Говорящий Кактус|Talking Cactus|Балакучий Кактус;Лейка на Голове|Watering Can on the Head|Лійка на Голові;Репей на Рукаве|Burr on the Sleeve|Реп’ях на Рукаві
машин|авто|car|мотоцикл=Пятое Колесо|Fifth Wheel|Пʼяте Колесо
компьют|програм|код|айти|comput|code|компʼют=Не Та Кнопка|Wrong Button|Не Та Кнопка;Сорок Вкладок|Forty Tabs|Сорок Вкладок;Выключить и Включить|Off and On Again|Вимкнути й Увімкнути
путеш|поход|travel|hik|подорож|похід=Компас Врёт|The Compass Lies|Компас Бреше;Чемодан на Коленке|Suitcase on the Knee|Валіза на Коліні;Короткая Дорога|The Shortcut|Коротка Дорога
рыбал|рыб|fish|риб=Вот Такая Рыба|A Fish This Big|Ось Така Риба
спать|сон|соня|sleep|спати=Ещё Пять Минут|Five More Minutes|Ще Пʼять Хвилин;Подушка с Собой|Brought a Pillow|Подушка з Собою;Правый Тапок|Right Slipper|Правий Капець
опазд|late|спізн=Уже Выхожу|Just Leaving|Вже Виходжу
теря|забыва|lose|forget|губ|забува=Где Мои Ключи|Where Are My Keys|Де Мої Ключі
шут|смеш|весёл|joke|funny|cheerful|жарт|весел=Смешинка во Рту|Case of the Giggles|Смішинка в Роті
упрям|stubborn|уперт=Ещё Разок|One More Try|Ще Разок;Лбом в Дверь|Head-First at the Door|Чолом у Двері;Из Принципа|On Principle|З Принципу
любозн|curious|допитл=Сто Вопросов|A Hundred Questions|Сто Запитань;А Что Там|What’s in There|А Що Там;Нос в Щёлку|Nose Through the Gap|Ніс у Шпаринку
мечта|dream|мрій=Голова в Облаках|Head in the Clouds|Голова у Хмарах
осторож|careful|обереж=Запасной Зонтик|Spare Umbrella|Запасна Парасолька;Шарф Дважды|Scarf Twice Round|Шарф Двічі;Сначала Проверим|Let’s Check First|Спершу Перевіримо
хитр|cunning=А Если Подумать|Come to Think of It|А Якщо Подумати
смел|азарт|brave|daring|сміл=Сначала Прыгну|Jump First|Спершу Стрибну
=Левый Носок|Left Sock|Ліва Шкарпетка
=Полтора Плана|A Plan and a Half|Півтора Плана
=Тёплый Свитер|Warm Jumper|Теплий Светр
=Сандалии по Праздникам|Sandals on Holidays|Сандалі на Свята
=Шнурок Развязался|Untied Shoelace|Розвʼязаний Шнурок
=Семь Карманов|Seven Pockets|Сім Кишень
=Сдача Мелочью|Small Change|Решта Дрібними
=Бутерброд Вниз|Butter Side Down|Бутерброд Донизу`.split('\n').map(l => { const [k, v] = l.split('='); return {hook: k && new RegExp('(^|[^\\p{L}])(' + k + ')', 'iu'), v} });
/* прозвище из двух слов: «Вежливый Барсук», «Дырявый Чайник». Окончания по роду: мужской, женский, средний */
const NOUN = 'm Чайник Чайника Чайник Чайника Kettle;m Сапог Сапога Чобіт Чобота Boot;m Зонтик Зонтика Парасоль Парасоля Umbrella;m Пирожок Пирожка Пиріжок Пиріжка Pie;m Чемодан Чемодана Чемодан Чемодана Suitcase;m Будильник Будильника Будильник Будильника Alarm_Clock;m Самовар Самовара Самовар Самовара Samovar;m Башмак Башмака Черевик Черевика Shoe;m Карман Кармана Рукав Рукава Pocket;m Сундук Сундука Комод Комода Trunk;f Пуговица Пуговицы Ґудзик_f Ґудзика Button;f Табуретка Табуретки Табуретка Табуретки Stool;f Кастрюля Кастрюли Каструля Каструлі Saucepan;f Шляпа Шляпы Шапка Шапки Hat;f Подушка Подушки Подушка Подушки Pillow;f Калоша Калоши Калоша Калоші Galosh;f Варежка Варежки Рукавичка Рукавички Mitten;f Плюшка Плюшки Плюшка Плюшки Bun;f Морковка Морковки Морквина Морквини Carrot;f Калитка Калитки Хвіртка Хвіртки Garden_Gate;n Ведро Ведра Відро Відра Bucket;n Одеяло Одеяла Простирадло Простирадла Blanket;n Варенье Варенья Варення Варення Jam;c Барсук Барсука Борсук Борсука Badger;c Енот Енота Єнот Єнота Raccoon;c Гусь Гуся Гусак Гусака Goose;c Лось Лося Лось Лося Moose;c Хомяк Хомяка Хомʼяк Хомʼяка Hamster;c Осьминог Осьминога Восьминіг Восьминога Octopus;c Верблюд Верблюда Верблюд Верблюда Camel;c Ёжик Ёжика Їжачок Їжачка Hedgehog;c Воробей Воробья Горобець Горобця Sparrow;c Бобёр Бобра Бобер Бобра Beaver;c Дракон Дракона Дракон Дракона Dragon;c Суслик Суслика Ховрах Ховраха Gopher;c Пеликан Пеликана Пелікан Пелікана Pelican';
const THING = 'Дырявый Дырявая Дырявое Дірявий Дірява Діряве Leaky;Скрипучий Скрипучая Скрипучее Рипучий Рипуча Рипуче Squeaky;Потерянный Потерянная Потерянное Загублений Загублена Загублене Lost;Кривой Кривая Кривое Кривий Крива Криве Crooked;Запасной Запасная Запасное Запасний Запасна Запасне Spare;Громкий Громкая Громкое Гучний Гучна Гучне Loud;Чужой Чужая Чужое Чужий Чужа Чуже Borrowed;Пыльный Пыльная Пыльное Пилюжний Пилюжна Пилюжне Dusty;Полосатый Полосатая Полосатое Смугастий Смугаста Смугасте Stripy;Тёплый Тёплая Тёплое Теплий Тепла Тепле Warm;Летающий Летающая Летающее Летючий Летюча Летюче Flying;Говорящий Говорящая Говорящее Балакучий Балакуча Балакуче Talking;Третий Третья Третье Третій Третя Третє Third;Бабушкин Бабушкина Бабушкино Бабусин Бабусина Бабусине Grandma’s;Мятный Мятная Мятное Мʼятний Мʼятна Мʼятне Minty;Забытый Забытая Забытое Забутий Забута Забуте Forgotten;Упрямый Упрямая Упрямое Упертий Уперта Уперте Stubborn;Секретный Секретная Секретное Секретний Секретна Секретне Secret';
const BEING = 'Вежливый Чемний Polite;Сонный Сонний Sleepy;Задумчивый Замислений Thoughtful;Деловой Діловий Businesslike;Подозрительный Підозрілий Suspicious;Храбрый Хоробрий Brave;Упрямый Упертий Stubborn;Мокрый Мокрий Soggy;Танцующий Танцівний Dancing;Скромный Скромний Modest;Голодный Голодний Hungry;Рассеянный Неуважний Absent-Minded;Полосатый Смугастий Stripy;Гордый Гордий Proud;Щекотный Лоскітливий Ticklish;Важный Поважний Important;Ночной Нічний Midnight;Бодрый Бадьорий Perky;Ворчливый Буркотливий Grumpy;Находчивый Кмітливий Resourceful';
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
const pick = a => a[Math.floor(Math.random() * a.length)], list = (s, i) => s.split(';').map(x => x.split(' ')).filter(x => x.length > i);
/* Что уже предлагали, помним по словам, в том числе после перезагрузки. Из многих случайных вариантов берём тот,
   чьи слова не попадались дольше всего, поэтому имя, предмет и прилагательное не идут по кругу */
const KEY = 'quest-ideas', words = v => v.toLowerCase().split(/[\s-]+/).filter(w => w.length > 3);
let used = null;
function newest(make, bad) {
  if (!used) { try { used = JSON.parse(localStorage.getItem(KEY)) } catch {} if (!Array.isArray(used)) used = [] }
  let best = '', low = Infinity;
  for (let j = 0; j < 150; j++) {
    const v = make(); if (!v || bad(v)) continue;
    const full = used.includes('=' + v) ? 5 : 0, sum = words(v).reduce((s, w) => s + (used.lastIndexOf(w) + 1) / (used.length + 1), full);
    if (sum < low) { low = sum; best = v } if (!sum) break;
  }
  if (best) { used = [...used, ...words(best), '=' + best].slice(-900); try { localStorage.setItem(KEY, JSON.stringify(used)) } catch {} }
  return best;
}
/* предмет или зверь с прилагательным нужного рода; small: строчными, для названия игры */
function pair(ws, i) {
  const own = ws.flatMap(k => list(W[k].noun, 5)), n = pick(Math.random() < .4 ? own : list(NOUN, 5)), uk = i === 2, being = n[0] === 'c', at = uk ? 3 : 1;
  const word = i === 1 ? n[5].replace('_', ' ') : n[at].replace('_f', ''), g = uk && (n[3].includes('_f') || n[3] === 'Капелюх') ? 'm' : n[0], fem = uk && n[3] === 'Папуга';
  const no = i === 1 ? word : n[at + 1], sex = {c: 0, m: 0, f: 1, n: 2}[fem ? 'f' : g];
  const adj = being ? (a => i === 1 ? a[2] : uk ? fem ? a[1].slice(0, -2) + 'а' : a[1] : a[0])(pick(list(BEING, 2))) : (a => i === 1 ? a[6] : a[(uk ? 3 : 0) + sex])(pick(list(THING, 6)));
  return {word, no, sex, adj, being};
}
function nickname(ws, i, fits) {
  const r = Math.random();
  if (fits.length && r < .3) return pick(fits);
  if (r < .5) return pick([...ws.flatMap(k => split(W[k].nick, i)), ...COMMON.filter(c => !c.hook).flatMap(c => split(c.v, i))]);
  const {word, no, sex, adj, being} = pair(ws, i), q = Math.random();
  if (being || q < .6) return adj + ' ' + word;
  if (q < .8) return ['Без', 'No', 'Без'][i] + ' ' + no;
  if (q < .9) return i === 1 ? 'Where’s My ' + word : (i ? ['Де Мій', 'Де Моя', 'Де Моє'] : ['Где Мой', 'Где Моя', 'Где Моё'])[sex] + ' ' + word;
  return i === 1 ? 'Wrong ' + word : (i ? ['Не Той', 'Не Та', 'Не Те'] : ['Не Тот', 'Не Та', 'Не То'])[sex] + ' ' + word;
}

export function heroName(b, p) {
  const i = /^[a-z]/i.test(p.name.trim()) ? 1 : LANG[b.lang] ?? 0, ws = worlds(b), w = W[ws[0]], she = p.kind === 'Она', he = p.kind === 'Он', mine = (p.hero.name || '').trim();
  /* у других героев не берём ни имя, ни слова прозвища */
  const others = new Set(b.players.filter(x => x !== p).flatMap(x => words(x.hero.name || '')));
  const real = p.name.trim().split(/\s+/)[0] || '', base = root(real), keep = p.nameMode === 'Оставить имя как есть' && real, made = p.nameMode === 'Придумать новое имя';
  const ends = [...he ? [] : w.ef.split(' '), ...she ? [] : w.em.split(' ')], ready = [...he ? [] : w.f.split(' '), ...she ? [] : w.m.split(' ')];
  /* новое имя: готовое или начало одного готового с окончанием этого мира */
  const starts = ready.map(n => root(n).slice(0, 4).replace(/[аеёиоуыэюяь]+$/, '')).filter(x => /[аеёиоуыэюя].*[^аеёиоуыэюя]$/i.test(x));
  /* двойная согласная на стыке и случайные грубые слова не нужны */
  const first = () => { const v = join(); return keep || !/пис[сья]|сос|сук|ху[йяе]|хер|бля|жоп|сра[лт]|еб[аеу]|гад|вош|кал[аоу]?$|елд|^тет|[бвгджзйклмнпрстфхцчшщ]{4}/i.test(v) ? v : '' };
  const glue = (a, e) => a.at(-1) === e[0] ? a + e.slice(1) : a + e;
  const join = () => keep ? i === 1 ? spell(real, 1) : real : !made && base ? (e => cap(i === 1 ? spell(glue(base, e), 1) : glue(base, spell(e, i))))(pick(ends)) : spell(Math.random() < .4 ? pick(ready) : cap(glue(pick(starts), pick(ends))), i);
  const about = [p.job, p.hobby, p.love, p.look, p.hero.role, p.hero.item, p.hero.weak, ...p.hero.traits || []].filter(Boolean).join(' '), fits = COMMON.filter(c => c.hook && c.hook.test(about)).flatMap(c => split(c.v, i));
  return newest(() => { const f = first(); return f && f + ' ' + nickname(ws, i, fits) }, v => v === mine || words(v).some(x => others.has(x) && x !== real.toLowerCase())) || mine;
}

export function gameTitle(b, now = '') {
  const i = LANG[b.lang] ?? 0, ws = worlds(b), eve = EVE[b.event.occasion], where = [...ws.flatMap(k => split(W[k].where, i)), ...eve ? [eve.split('|')[i]] : []], what = split(W[ws[0]].what, i);
  const thing = () => { const {adj, word} = pair(ws, i); return i === 1 ? (/s$/.test(adj) ? adj : 'The ' + adj.toLowerCase()) + ' ' + word.toLowerCase() : adj + ' ' + word.toLowerCase() };
  return newest(() => (Math.random() < .5 ? pick(what) : thing()) + ' ' + pick(where), v => v === now.trim()) || now;
}
