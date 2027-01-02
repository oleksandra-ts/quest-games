/* Опросник: одни и те же вопросы для клиента (brief.html) и для автора (setup.html) на трёх языках.
   Ответ на вопрос с вариантами хранится русским вариантом, поэтому язык можно переключить в любой момент. */
export const LANGS = [['ru', 'Русский'], ['en', 'English'], ['uk', 'Українська']];
const at = lang => Math.max(0, LANGS.findIndex(l => l[0] === lang));

const WORLDS = [['fantasy', 'Фэнтези', 'Fantasy', 'Фентезі'], ['space', 'Космос', 'Space', 'Космос'], ['cyber', 'Киберпанк', 'Cyberpunk', 'Кіберпанк'], ['steam', 'Стимпанк', 'Steampunk', 'Стімпанк'], ['medieval', 'Средневековье', 'Middle Ages', 'Середньовіччя'], ['western', 'Вестерн', 'Western', 'Вестерн'], ['pirates', 'Пираты', 'Pirates', 'Пірати'], ['postapo', 'Постапокалипсис', 'Post-apocalypse', 'Постапокаліпсис'], ['detective', 'Детектив', 'Detective', 'Детектив'], ['myth', 'Мифы и легенды', 'Myths and legends', 'Міфи та легенди'], ['sea', 'Подводный мир', 'Underwater world', 'Підводний світ'], ['hero', 'Супергерои', 'Superheroes', 'Супергерої'], ['any', 'Выберите за меня', 'Choose for me', 'Оберіть за мене']];

/* t: t строка, a текст, c один вариант, m несколько, d дата, n число. Везде порядок: русский, английский, украинский */
const CONTACT = [
  {k: 'email', t: 'email', l: ['Почта', 'Email', 'Пошта'], ph: ['name@mail.com', 'name@mail.com', 'name@mail.com']},
  {k: 'phone', t: 'tel', l: ['Телефон', 'Phone', 'Телефон'], ph: ['+380 67 000 00 00', '+380 67 000 00 00', '+380 67 000 00 00']},
  {k: 'viber', t: 'tel', l: ['Viber', 'Viber', 'Viber'], ph: ['Номер телефона', 'Phone number', 'Номер телефону']},
  {k: 'telegram', t: 't', l: ['Telegram', 'Telegram', 'Telegram'], ph: ['@имя или номер', '@username or number', '@імʼя або номер']},
];
const EVENT = [
  {k: 'occasion', t: 'c', l: ['По какому поводу игра?', 'What is the occasion?', 'З якої нагоди гра?'], o: [['Новый год', 'New Year', 'Новий рік'], ['День рождения', 'Birthday', 'День народження'], ['Семейный вечер', 'Family evening', 'Сімейний вечір'], ['Встреча друзей', 'Friends get-together', 'Зустріч друзів'], ['Корпоратив', 'Company party', 'Корпоратив'], ['Просто так', 'Just for fun', 'Просто так']], own: ['Другой повод', 'Another occasion', 'Інша нагода']},
  {k: 'date', t: 'd', l: ['Когда играете?', 'When are you playing?', 'Коли граєте?']},
  {k: 'length', t: 'c', l: ['Сколько примерно должна длиться игра?', 'Roughly how long should the game last?', 'Скільки приблизно має тривати гра?'], o: [['1 час', '1 hour', '1 година'], ['2 часа', '2 hours', '2 години'], ['3 часа', '3 hours', '3 години'], ['4 часа', '4 hours', '4 години'], ['5 часов и больше', '5 hours or more', '5 годин і більше'], ['Несколько вечеров', 'Several evenings', 'Кілька вечорів'], ['Не знаю', 'Not sure', 'Не знаю']], own: ['Своё время, например 2,5 часа', 'Your own time, e.g. 2.5 hours', 'Свій час, наприклад 2,5 години']},
  {k: 'place', t: 'c', l: ['Где будете играть?', 'Where will you play?', 'Де гратимете?'], o: [['Дома', 'At home', 'Вдома'], ['На природе', 'Outdoors', 'На природі'], ['В кафе или зале', 'In a café or a hall', 'У кафе чи залі'], ['Онлайн', 'Online', 'Онлайн']], own: ['Другое место', 'Another place', 'Інше місце']},
  {k: 'exp', t: 'c', l: ['Кто-нибудь уже играл в ролевые игры?', 'Has anyone played role-playing games before?', 'Хтось уже грав у рольові ігри?'], o: [['Все новички', 'Everyone is new', 'Усі новачки'], ['Кто-то пробовал', 'Some have tried', 'Дехто пробував'], ['Все играли', 'Everyone has played', 'Усі грали']]},
  {k: 'tech', t: 'm', l: ['Что будет под рукой?', 'What will you have at hand?', 'Що буде під рукою?'], o: [['Телефоны', 'Phones', 'Телефони'], ['Планшет', 'Tablet', 'Планшет'], ['Ноутбук', 'Laptop', 'Ноутбук'], ['Телевизор', 'TV', 'Телевізор'], ['Принтер', 'Printer', 'Принтер'], ['Кубики', 'Dice', 'Кубики'], ['3D-принтер', '3D printer', '3D-принтер']]},
  {k: 'secret', t: 'c', l: ['Участники знают про игру?', 'Do the players know about the game?', 'Учасники знають про гру?'], o: [['Да', 'Yes', 'Так'], ['Нет, это сюрприз', 'No, it is a surprise', 'Ні, це сюрприз'], ['Знает часть', 'Some of them do', 'Знає частина']]},
];
const WORLD = [
  {k: 'custom', t: 't', l: ['Свой вариант мира', 'Your own world', 'Свій варіант світу'], ph: ['Например: школа магии на космической станции', 'For example: a school of magic on a space station', 'Наприклад: школа магії на космічній станції']},
  {k: 'with', t: 'a', l: ['Что взять из других миров?', 'What should we borrow from other worlds?', 'Що взяти з інших світів?'], h: ['Необязательно. Предметы, существа, техника, места.', 'Optional. Objects, creatures, technology, places.', 'Необовʼязково. Предмети, істоти, техніка, місця.'], ph: ['Например: у людей световые мечи, андроиды и звездолёты, а рядом живут эльфы, орки и драконы', 'For example: people have laser swords, androids and starships, and live alongside elves, orcs and dragons', 'Наприклад: у людей світлові мечі, андроїди й зорельоти, а поруч живуть ельфи, орки та дракони']},
  {k: 'like', t: 'a', l: ['На что должен быть похож мир?', 'What should the world feel like?', 'На що має бути схожий світ?'], h: ['Фильмы, книги, игры или просто своё описание.', 'Films, books, games or simply your own description.', 'Фільми, книжки, ігри або просто свій опис.']},
  {k: 'mood', t: 'm', l: ['Какое настроение у игры?', 'What is the mood of the game?', 'Який настрій у гри?'], o: [['Добрая сказка', 'Kind fairy tale', 'Добра казка'], ['Смешная', 'Funny', 'Смішна'], ['Загадочная', 'Mysterious', 'Загадкова'], ['Эпичная', 'Epic', 'Епічна'], ['Приключенческая', 'Adventurous', 'Пригодницька'], ['Страшноватая', 'A little scary', 'Трохи страшна'], ['Трогательная', 'Touching', 'Зворушлива']]},
  {k: 'magic', t: 'c', l: ['Сколько в мире чудес?', 'How much wonder is there in the world?', 'Скільки у світі див?'], h: ['Магия, суперсилы, невозможные технологии.', 'Magic, superpowers, impossible technology.', 'Магія, суперсили, неможливі технології.'], o: [['Всё волшебное', 'Everything is magical', 'Усе чарівне'], ['Чудеса редки', 'Wonders are rare', 'Дива рідкісні'], ['Всё как в жизни', 'Just like real life', 'Усе як у житті']]},
  {k: 'taboo', t: 'm', l: ['Чего в игре быть не должно?', 'What must not be in the game?', 'Чого у грі бути не повинно?'], h: ['Страхи, болезненные темы и всё, что испортит вечер.', 'Fears, painful topics and anything that would spoil the evening.', 'Страхи, болючі теми й усе, що зіпсує вечір.'], o: [['Кровь', 'Blood', 'Кров'], ['Смерть героев', 'Death of heroes', 'Смерть героїв'], ['Страшные чудовища', 'Scary monsters', 'Страшні чудовиська'], ['Пауки и насекомые', 'Spiders and insects', 'Павуки й комахи'], ['Темнота', 'Darkness', 'Темрява'], ['Потеря близких', 'Loss of loved ones', 'Втрата близьких'], ['Алкоголь', 'Alcohol', 'Алкоголь'], ['Оружие', 'Weapons', 'Зброя'], ['Религия', 'Religion', 'Релігія'], ['Политика', 'Politics', 'Політика']], own: ['Что ещё лучше обойти стороной', 'Anything else to avoid', 'Що ще краще оминути']},
];
/* первые пять вопросов о человеке, остальные о его герое */
const PERSON = [
  {k: 'age', t: 'n', l: ['Возраст', 'Age', 'Вік'], req: 1},
  {k: 'rel', t: 't', l: ['Кем приходится остальным?', 'How are they related to the others?', 'Ким доводиться іншим?'], ph: ['Например: младшая сестра, папа', 'For example: younger sister, dad', 'Наприклад: молодша сестра, тато']},
  {k: 'job', t: 't', l: ['Чем занимается?', 'What do they do?', 'Чим займається?'], ph: ['Профессия, школа, класс, кружки', 'Job, school, grade, clubs', 'Професія, школа, клас, гуртки']},
  {k: 'hobby', t: 'a', l: ['Чем увлекается?', 'What are they into?', 'Чим захоплюється?'], ph: ['Рисует, собирает лего, знает всё о динозаврах', 'Draws, builds Lego, knows everything about dinosaurs', 'Малює, збирає лего, знає все про динозаврів']},
  {k: 'love', t: 'a', l: ['Любимые фильмы, мультики, игры, книги', 'Favourite films, cartoons, games, books', 'Улюблені фільми, мультики, ігри, книжки']},
  {k: 'kind', t: 'c', l: ['Герой в игре', 'The hero in the game', 'Герой у грі'], o: [['Она', 'She', 'Вона'], ['Он', 'He', 'Він'], ['Не человек', 'Not a human', 'Не людина'], ['Неважно', 'Does not matter', 'Неважливо']]},
  {k: 'nameMode', t: 'c', l: ['Как назвать героя?', 'How should we name the hero?', 'Як назвати героя?'], o: [['Оставить имя как есть', 'Keep the real name', 'Залишити імʼя як є'], ['Адаптировать имя к миру игры', 'Adapt the name to the game world', 'Адаптувати імʼя до світу гри'], ['Придумать новое имя', 'Make up a new name', 'Вигадати нове імʼя']]},
  {k: 'lookMode', t: 'c', l: ['Насколько герой похож на человека?', 'How much should the hero look like the person?', 'Наскільки герой схожий на людину?'], o: [['Узнаваемо похож', 'Clearly recognisable', 'Впізнавано схожий'], ['Немного похож', 'A little alike', 'Трохи схожий'], ['Полностью придуманный', 'Completely made up', 'Повністю вигаданий']]},
  {k: 'look', t: 'a', l: ['Что обязательно сохранить или добавить во внешности?', 'What must we keep or add in the look?', 'Що обовʼязково зберегти чи додати у зовнішності?'], ph: ['Очки, рыжие кудри, любимый цвет, крылья', 'Glasses, red curls, favourite colour, wings', 'Окуляри, руді кучері, улюблений колір, крила']},
];
const LVL = {k: 'lvl', t: 'c', l: ['Сложность', 'Difficulty', 'Складність'], o: [['По возрасту', 'By age', 'За віком'], ['Средняя', 'Medium', 'Середня'], ['Легче', 'Easier', 'Легше']]};
/* цвет героя: русский, английский, украинский, цвет кружка, слова для промпта */
export const COLORS = [['Синий', 'Blue', 'Синій', '#2f62d9', 'sapphire blue'], ['Зелёный', 'Green', 'Зелений', '#2f9a55', 'emerald green'], ['Розовый', 'Pink', 'Рожевий', '#ee79b0', 'rose pink'], ['Фиолетовый', 'Violet', 'Фіолетовий', '#7f4fd0', 'violet'], ['Оранжевый', 'Orange', 'Помаранчевий', '#f0862c', 'warm orange'], ['Красный', 'Red', 'Червоний', '#d23b3b', 'crimson red'], ['Бирюзовый', 'Turquoise', 'Бірюзовий', '#27b3b3', 'turquoise'], ['Жёлтый', 'Yellow', 'Жовтий', '#edc12f', 'golden yellow'], ['Белый', 'White', 'Білий', '#ffffff', 'snow white'], ['Чёрный', 'Black', 'Чорний', '#26262b', 'charcoal black']];
const HERO = [
  {k: 'name', t: 't', idea: 1, l: ['Имя героя', 'Hero name', 'Імʼя героя']},
  {k: 'role', t: 't', l: ['Кем будет в игре', 'Role in the game', 'Ким буде у грі']},
  {k: 'color', t: 'c', l: ['Цвет героя', 'Hero colour', 'Колір героя'], h: ['Главный цвет костюма. Лучше, когда у каждого свой.', 'The main colour of the costume. Best when everyone has their own.', 'Головний колір костюма. Краще, коли в кожного свій.'], o: COLORS.map(c => c.slice(0, 3))},
  {k: 'power', t: 'a', l: ['Особая сила', 'Special power', 'Особлива сила']},
  {k: 'item', t: 't', l: ['Предмет или спутник', 'Item or companion', 'Предмет або супутник']},
  {k: 'tie', t: 'a', l: ['Как связан с историей и злодеем', 'Link to the story and the villain', 'Як повʼязаний з історією та лиходієм']},
  {k: 'traits', t: 'm', l: ['Характер', 'Character', 'Характер'], o: [['Смелый', 'Brave', 'Сміливий'], ['Осторожный', 'Careful', 'Обережний'], ['Весёлый', 'Cheerful', 'Веселий'], ['Спокойный', 'Calm', 'Спокійний'], ['Любознательный', 'Curious', 'Допитливий'], ['Упрямый', 'Stubborn', 'Упертий'], ['Добрый', 'Kind', 'Добрий'], ['Хитрый', 'Cunning', 'Хитрий'], ['Мечтатель', 'Dreamer', 'Мрійник'], ['Лидер', 'Leader', 'Лідер'], ['Стеснительный', 'Shy', 'Соромʼязливий'], ['Азартный', 'Daring', 'Азартний']]},
  {k: 'weak', t: 't', l: ['Милая слабость', 'Endearing weakness', 'Мила слабкість']},
  {k: 'fun', t: 'm', l: ['Что в игре понравится больше всего', 'What they will enjoy most', 'Що у грі сподобається найбільше'], o: [['Загадки', 'Riddles', 'Загадки'], ['Сражения', 'Battles', 'Битви'], ['Разговоры и роли', 'Talking and acting', 'Розмови й ролі'], ['Исследовать мир', 'Exploring the world', 'Досліджувати світ'], ['Собирать сокровища', 'Collecting treasure', 'Збирати скарби'], ['Смешить всех', 'Making everyone laugh', 'Смішити всіх'], ['Помогать другим', 'Helping others', 'Допомагати іншим']]},
  {k: 'read', t: 'c', l: ['Читает без помощи?', 'Do they read on their own?', 'Читає без допомоги?'], o: [['Да, свободно', 'Yes, easily', 'Так, вільно'], ['Медленно', 'Slowly', 'Повільно'], ['Ещё нет', 'Not yet', 'Ще ні']]},
  {k: 'avoid', t: 't', l: ['Чего боится или не любит?', 'What do they fear or dislike?', 'Чого боїться чи не любить?'], ph: ['Проигрывать, громких звуков, быть в центре внимания', 'Losing, loud noises, being the centre of attention', 'Програвати, гучних звуків, бути в центрі уваги']},
];
const PLAY = [
  {k: 'mix', t: 'm', l: ['Чего в игре должно быть больше?', 'What should there be more of?', 'Чого у грі має бути більше?'], o: [['Загадки и шифры', 'Riddles and ciphers', 'Загадки й шифри'], ['Сражения', 'Battles', 'Битви'], ['Разговоры и отыгрыш', 'Talking and role-play', 'Розмови й відіграш'], ['Исследование мира', 'Exploring the world', 'Дослідження світу'], ['Задания руками', 'Hands-on tasks', 'Завдання руками'], ['Поиск предметов по дому', 'Finding things around the house', 'Пошук предметів по дому']]},
  {k: 'fail', t: 'c', l: ['Что бывает, если герой проигрывает?', 'What happens when a hero fails?', 'Що буває, якщо герой програє?'], o: [['Ничего страшного, пробует ещё раз', 'No big deal, they try again', 'Нічого страшного, пробує ще раз'], ['Временно выбывает, друзья выручают', 'Out for a while, friends come to the rescue', 'Тимчасово вибуває, друзі виручають'], ['Всё всерьёз, можно проиграть', 'It is serious, you can lose', 'Усе всерйоз, можна програти']]},
  {k: 'team', t: 'c', l: ['Герои действуют вместе или соперничают?', 'Do the heroes work together or compete?', 'Герої діють разом чи змагаються?'], o: [['Только вместе', 'Only together', 'Тільки разом'], ['Как захотят', 'As they like', 'Як захочуть'], ['Вместе, но у каждого своя тайная цель', 'Together, but each has a secret goal', 'Разом, але в кожного своя таємна мета'], ['Соперничают', 'They compete', 'Змагаються']]},
];
const STORY = [
  {k: 'goal', t: 'a', l: ['О чём будет история?', 'What will the story be about?', 'Про що буде історія?']},
  {k: 'villain', t: 'a', l: ['Кто мешает героям?', 'Who stands in the heroes’ way?', 'Хто заважає героям?']},
  {k: 'goal_wish', t: 't', l: ['Пожелание к истории', 'A wish for the story', 'Побажання до історії'], ph: ['Например: пусть это будет маяк', 'For example: let there be a lighthouse', 'Наприклад: нехай це буде маяк']},
  {k: 'villain_wish', t: 't', l: ['Пожелание к злодею', 'A wish for the villain', 'Побажання до лиходія'], ph: ['Например: злодеем будет дракон', 'For example: the villain is a dragon', 'Наприклад: лиходієм буде дракон']},
  {k: 'jokes', t: 'a', l: ['Семейные шутки, истории и традиции', 'Family jokes, stories and traditions', 'Сімейні жарти, історії та традиції'], h: ['Их вплетут в сюжет, и игра станет по-настоящему вашей.', 'We will weave them into the plot, so the game becomes truly yours.', 'Їх вплетуть у сюжет, і гра стане по-справжньому вашою.']},
  {k: 'npc', t: 'a', l: ['Кого ещё встретить в игре?', 'Who else should appear in the game?', 'Кого ще зустріти у грі?'], ph: ['Бабушка в роли мудрой волшебницы, кот как страж ворот', 'Grandma as a wise sorceress, the cat as a gatekeeper', 'Бабуся в ролі мудрої чарівниці, кіт як вартовий брами']},
  {k: 'places', t: 't', l: ['Дорогие вам места', 'Places dear to you', 'Дорогі вам місця'], ph: ['Дача, город детства, пляж из прошлого отпуска', 'Summer house, childhood town, last year’s beach', 'Дача, місто дитинства, пляж із минулої відпустки']},
  {k: 'bonds', t: 'a', l: ['Какие отношения между участниками?', 'How do the players get along?', 'Які стосунки між учасниками?']},
  {k: 'gift', t: 't', l: ['Есть ли настоящий подарок или сюрприз?', 'Is there a real gift or surprise?', 'Чи є справжній подарунок або сюрприз?'], ph: ['Подарок под ёлкой, который найдут по карте', 'A gift under the tree, found with a map', 'Подарунок під ялинкою, який знайдуть за мапою']},
  {k: 'more', t: 'a', l: ['Что ещё важно знать?', 'Anything else we should know?', 'Що ще важливо знати?']},
];
export const UI = {
  title: ['Опросник для новой игры', 'Questionnaire for a new game', 'Опитувальник для нової гри'], steps: [['Событие', 'Event', 'Подія'], ['Мир', 'World', 'Світ'], ['Участники и герои', 'Players and heroes', 'Учасники та герої'], ['История', 'Story', 'Історія']],
  lead: [['Расскажите о событии', 'Tell us about the event', 'Розкажіть про подію'], ['В каком мире играем?', 'Which world are we playing in?', 'У якому світі граємо?'], ['Кто играет и кем станет?', 'Who is playing, and as whom?', 'Хто грає і ким стане?'], ['Какой будет история?', 'What will the story be?', 'Якою буде історія?']],
  sub: [['Обязательны только имя и один способ связи. Ответы сохраняются на этом устройстве.', 'Only your name and one contact are required. Answers are saved on this device.', 'Обовʼязкові лише імʼя та один спосіб звʼязку. Відповіді зберігаються на цьому пристрої.'], ['Выберите основной мир. Если хочется необычного, добавьте в него элементы других миров.', 'Choose the main world. For something unusual, add touches of other worlds.', 'Оберіть основний світ. Якщо хочеться незвичного, додайте елементи інших світів.'], ['Добавьте всех, кто будет за столом, вместе с ведущим. Обязательны только имя и возраст. Героя можно не описывать, тогда его придумает автор игры.', 'Add everyone at the table, including the game master. Only name and age are required. You can skip the hero, then the author will invent one.', 'Додайте всіх, хто буде за столом, разом із ведучим. Обовʼязкові лише імʼя та вік. Героя можна не описувати, тоді його вигадає автор гри.'], ['Здесь всё по желанию. Чем больше деталей, тем больше игра будет вашей.', 'Everything here is optional. The more details, the more the game is yours.', 'Тут усе за бажанням. Що більше деталей, то більше гра буде вашою.']],
  you: ['Как вас зовут?', 'What is your name?', 'Як вас звати?'], contact: ['Как с вами связаться?', 'How can we reach you?', 'Як з вами звʼязатися?'], one: ['Заполните хотя бы одно поле.', 'Fill in at least one field.', 'Заповніть хоча б одне поле.'], many: ['можно несколько', 'choose any', 'можна кілька'],
  human: ['О человеке', 'About the person', 'Про людину'], hero: ['Герой', 'Hero', 'Герой'],
  alsono: ['Сначала выберите основной мир.', 'Choose the main world first.', 'Спершу оберіть основний світ.'],
  world: ['Основной мир', 'Main world', 'Основний світ'], also: ['Элементы других миров', 'Touches of other worlds', 'Елементи інших світів'], alsoh: ['До двух миров. Они добавят детали, а главным останется основной.', 'Up to two. They add details, the main world stays the main one.', 'До двох світів. Вони додадуть деталі, а головним залишиться основний.'], pname: ['Имя', 'Name', 'Імʼя'], person: ['Участник', 'Player', 'Учасник'], add: ['Добавить участника', 'Add a player', 'Додати учасника'], del: ['Удалить участника', 'Remove this player', 'Видалити учасника'], sure: ['Точно удалить?', 'Really remove?', 'Точно видалити?'],
  gm: ['Кто ведёт первую игру?', 'Who runs the first game?', 'Хто веде першу гру?'], gmh: ['Ведущий рассказывает историю и играет за злодеев. Герой есть у каждого, поэтому в следующий раз вести может другой.', 'The game master tells the story and plays the villains. Everyone has a hero, so someone else can run it next time.', 'Ведучий розповідає історію та грає за лиходіїв. Герой є в кожного, тому наступного разу вести може інший.'], ext: ['Никто из нас, нужен ведущий', 'None of us, we need a game master', 'Ніхто з нас, потрібен ведучий'], play: ['Как играем', 'How we play', 'Як граємо'],
  none: ['Нет ответа', 'No answer', 'Немає відповіді'], edit: ['Изменить', 'Edit', 'Змінити'], editAll: ['Изменить весь раздел', 'Edit the whole section', 'Змінити весь розділ'], done: ['Готово', 'Done', 'Готово'], undo: ['Отменить', 'Cancel', 'Скасувати'],
};
/* Переводы кнопок и подсказок: tr(lang)('one') */
export const tr = lang => { const i = at(lang); return (key, n) => (n == null ? UI[key] : UI[key][n])[i] };

/* ---------- состояние ---------- */
const uid = () => Math.random().toString(36).slice(2, 9);
const person = () => ({id: uid(), name: '', lvl: 'По возрасту', nameMode: 'Адаптировать имя к миру игры', hero: {}});
export const fresh = () => ({v: 1, lang: 'ru', client: {}, event: {}, world: {pick: []}, players: [person()], gm: '', play: {}, story: {}, rest: ''});
const text = (v, n = 3000) => typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '';
/* Ответы приходят из интернета: берём только известные поля и только текст */
export function tidy(d) {
  const f = fresh(); if (!d || typeof d !== 'object') return f;
  const take = (src, qs) => {
    const o = {}; if (!src || typeof src !== 'object') return o;
    for (const q of qs) {
      const v = src[q.k], names = q.o?.map(x => x[0]);
      if (q.t === 'm') { const a = Array.isArray(v) ? [...new Set(v)].filter(x => names.includes(x)) : []; if (a.length) o[q.k] = a }
      else if (q.t === 'c') { if (names.includes(v)) o[q.k] = v }
      else if (text(v).trim()) o[q.k] = text(v);
      if (q.own && text(src[q.k + '_own']).trim()) o[q.k + '_own'] = text(src[q.k + '_own'], 500);
    }
    return o;
  };
  f.lang = LANGS[at(d.lang)][0]; f.client = take(d.client, [{k: 'name'}, ...CONTACT]); f.event = take(d.event, EVENT);
  f.world = {...take(d.world, WORLD), pick: (Array.isArray(d.world?.pick) ? [...new Set(d.world.pick)] : []).filter(x => WORLDS.some(w => w[0] === x)).slice(0, 3)};
  /* раньше миры выбирали без главного: там «Детектив» рядом с другим миром был настроением */
  if (d.world?.main === true) f.world.main = true; else if (f.world.pick[0] === 'detective' && f.world.pick.length > 1) f.world.pick.push(f.world.pick.shift());
  if (Array.isArray(d.players) && d.players.length) f.players = d.players.slice(0, 12).map(p => ({...person(), ...take(p, [{k: 'name'}, LVL, ...PERSON]), id: typeof p?.id === 'string' && /^[a-z0-9]{1,12}$/.test(p.id) ? p.id : uid(), hero: take(p?.hero, HERO)}));
  f.gm = d.gm === 'ext' || f.players.some(p => p.id === d.gm) ? d.gm : ''; f.play = take(d.play, PLAY); f.story = take(d.story, STORY); f.rest = text(d.rest, 200000);
  if (d.consent === true) f.consent = true; if (d.del === true) f.del = true;
  return f;
}
export const contacts = c => CONTACT.filter(q => c?.[q.k]?.trim()).map(q => [q.k, q.l[0], c[q.k].trim()]);
const named = p => p.name.trim();
export const isEmpty = b => !b || !b.rest && !Object.keys({...b.event, ...b.play, ...b.story}).length && !b.world.pick.length && Object.keys(b.world).length < 2 && !b.players.some(p => named(p) || p.age);
/* Коротко об игре для карточки: стиль, сколько человек за столом (вместе с ведущим), завязка */
export const gist = b => ({style: [...b.world.pick.filter(k => k !== 'any').map(k => WORLDS.find(w => w[0] === k)[1]), b.world.custom?.trim()].filter(Boolean).join(' + '), count: b.players.filter(p => named(p) || p.age).length || '', about: b.story.goal?.trim() || ''});
/* Чего не хватает, чтобы отправить: [шаг, номер участника] */
export function missing(b) {
  if (!b.client.name?.trim() || !contacts(b.client).length) return {step: 0};
  if (!b.world.pick.length && !b.world.custom?.trim()) return {step: 1};
  const i = b.players.findIndex(p => !named(p) || !(+p.age > 0 && +p.age <= 120)); return i < 0 ? null : {step: 2, cur: i};
}

/* ---------- текст ---------- */
const AGE = ['Сказка', 'Лёгкая', 'Средняя', 'Сложная'], byAge = a => a <= 6 ? 0 : a <= 9 ? 1 : a <= 13 ? 2 : 3;
const level = p => p.lvl === 'Средняя' ? 'Средняя (выбрана средняя)' : !(+p.age > 0) ? '' : p.lvl === 'Легче' ? (byAge(+p.age) ? AGE[byAge(+p.age) - 1] : 'Сказка с помощником') + ' (выбрано легче)' : AGE[byAge(+p.age)] + ' (по возрасту)';
/* Русский текст в том же виде, в каком его отдаёт прежний опросник: его понимает мастерская */
export function toText(b, game) {
  const rows = (o, qs) => qs.map(q => { let v = Array.isArray(o[q.k]) ? o[q.k].join(', ') : String(o[q.k] ?? '').trim(); if (q.t === 'd') v = v.split('-').reverse().join('.'); return [q.l[0], [v, (q.own && o[q.k + '_own'] || '').trim()].filter(Boolean).join('; ')] });
  const ps = b.players.filter(p => named(p) || p.age), gm = b.players.find(p => p.id === b.gm), name = p => named(p) || 'Участник';
  const secs = [['Событие', [['Язык игры', game || ''], ['Как вас зовут?', b.client.name || ''], ['Как с вами связаться?', contacts(b.client).map(c => c[1] + ' ' + c[2]).join(', ')], ...rows(b.event, EVENT)]],
    ['Мир', [['Мир', b.world.pick.map(k => WORLDS.find(w => w[0] === k)[1]).join(' + ')], ['Основной мир', b.world.pick.length > 1 ? WORLDS.find(w => w[0] === b.world.pick[0])[1] : ''], ...rows(b.world, WORLD)]],
    ...ps.map(p => [name(p), rows(p, PERSON)]),
    ...ps.filter(p => Object.keys(p.hero).length).map(p => ['Герой: ' + (p.hero.name || name(p)), [['Играет', name(p)], ...rows(p.hero, HERO.slice(1)), ['Сложность', level(p)]]]),
    ['Как играем', [['Ведущий первой игры', gm ? name(gm) : b.gm === 'ext' ? 'Нужен ведущий со стороны' : ''], ...rows(b.play, PLAY)]], ['История', rows(b.story, STORY)]];
  const body = secs.map(([t, r]) => [t, r.filter(x => x[1])]).filter(s => s[1].length);
  return body.length ? 'ОПРОСНИК ДЛЯ НОВОЙ ИГРЫ\n\n' + body.map(([t, r]) => t.toUpperCase() + '\n' + r.map(([q, a]) => q + (/[?:]$/.test(q) ? ' ' : ': ') + a.replace(/\s*\n\s*/g, '; ')).join('\n')).join('\n\n') + (b.rest ? '\n\n' + b.rest : '') : b.rest;
}
/* Клиент без личной ссылки присылает текст: разбираем его обратно. Непонятные строки не теряем, они остаются в rest */
export function fromText(src) {
  const b = fresh(), secs = [], rest = []; let s; b.players = [];
  for (const l of String(src).replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n').map(x => x.trim())) {
    if (!l || /^ОПРОСНИК ДЛЯ НОВОЙ ИГРЫ$/.test(l)) continue;
    if (l === l.toUpperCase() && /\p{L}{2}/u.test(l) && (l.startsWith('ГЕРОЙ: ') || !/[:?]/.test(l))) secs.push(s = {t: l, rows: []}); else if (s) s.rows.push(l); else rest.push(l);
  }
  const where = secs.findIndex(x => x.t === 'МИР'); if (where < 0) return null;
  const val = (sec, label) => { const i = sec.rows.findIndex(r => r.startsWith(label) && /^[:\s]/.test(r.slice(label.length) || ' ')); return i < 0 ? '' : sec.rows.splice(i, 1)[0].slice(label.length).replace(/^:?\s*/, '') };
  const read = (sec, qs, o) => { for (const q of qs) {
    let v = val(sec, q.l[0]); if (!v) continue;
    if (!q.o) { o[q.k] = q.t !== 'd' ? v : /^\d\d\.\d\d\.\d{4}$/.test(v) ? v.split('.').reverse().join('-') : ''; if (q.t === 'd' && !o[q.k]) rest.push(q.l[0] + ' ' + v); continue }
    const names = q.o.map(x => x[0]).sort((a, c) => c.length - a.length), got = [];
    for (let n; (n = names.find(n => v.startsWith(n) && /^([,;]|$)/.test(v.slice(n.length))));) { got.push(n); v = v.slice(n.length); if (q.t === 'c' || v[0] !== ',') break; v = v.replace(/^,\s*/, '') }
    v = v.replace(/^[;,]\s*/, ''); if (got.length) o[q.k] = q.t === 'm' ? got : got[0]; if (v) q.own ? o[q.k + '_own'] = v : rest.push(q.l[0] + ' ' + v);
  } };
  const title = t => t.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, c) => a + c.toUpperCase()), heroes = secs.filter(x => x.t.startsWith('ГЕРОЙ: '));
  let game = false;
  secs.forEach((sec, i) => {
    if (sec.t === 'СОБЫТИЕ') {
      val(sec, 'Язык игры'); b.client.name = val(sec, 'Как вас зовут?'); let c = val(sec, 'Как с вами связаться?'); read(sec, EVENT, b.event);
      const grab = (k, re) => { const m = c.match(re); if (m) { b.client[k] = (m[1] ?? m[0]).trim(); c = c.replace(m[0], ' ') } };
      grab('email', /(?:почта\s+)?([\w.+-]+@[\w-]+\.[\w.-]*\w)/i); grab('viber', /(?:viber|вайбер)[\s:]*(\+?\d[\d\s()-]{6,}\d)/i); grab('telegram', /(?:telegram|телеграм+)[\s:]*(@?\w{4,}|\+?\d[\d\s()-]{6,}\d)/i); grab('telegram', b.client.telegram ? /$^/ : /@\w{4,}/); grab('phone', /(?:телефон\s+)?(\+?\d[\d\s()-]{6,}\d)/i);
      if (/[\p{L}\d]/u.test(c)) rest.push('Как с вами связаться? ' + c.replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,]+$/g, ''));
    } else if (sec.t === 'МИР') { b.world.pick = val(sec, 'Мир').split(' + ').map(n => WORLDS.find(w => w[1] === n)?.[0]).filter(Boolean); if (val(sec, 'Основной мир')) b.world.main = true; read(sec, WORLD, b.world) }
    else if (sec.t === 'КАК ИГРАЕМ') { game = true; b.gmName = val(sec, 'Ведущий первой игры'); val(sec, 'Смена ведущего'); read(sec, PLAY, b.play) }
    else if (sec.t === 'ИСТОРИЯ') { game = true; read(sec, STORY, b.story) }
    else if (sec.t.startsWith('ГЕРОЙ: ')) game = true;
    else if (i > where && !game) {
      const p = person(), h = heroes[b.players.length]; p.name = h && val(h, 'Играет') || title(sec.t); read(sec, PERSON, p);
      if (h) { p.hero.name = title(h.t.slice(7)); read(h, HERO.slice(1), p.hero); const d = val(h, 'Сложность'); p.lvl = /выбрана средняя/.test(d) ? 'Средняя' : /выбрано легче/.test(d) ? 'Легче' : 'По возрасту' }
      b.players.push(p);
    } else rest.push(sec.t);
    rest.push(...sec.rows);
  });
  if (!b.players.length) b.players = [person()];
  b.gm = b.gmName === 'Нужен ведущий со стороны' ? 'ext' : b.players.find(p => p.name === b.gmName)?.id || ''; delete b.gmName; b.rest = rest.join('\n');
  return tidy(b);
}
/* То, что нужно промптам для картинок */
export const forArt = b => isEmpty(b) ? null : {
  worlds: b.world.pick.map(k => WORLDS.find(w => w[0] === k)[1]), own: b.world.custom || '', with: b.world.with || '', like: b.world.like || '', mood: (b.world.mood || []).join(', '), taboo: [...(b.world.taboo || []), b.world.taboo_own || ''].join(', '),
  goal: b.story.goal || b.story.goal_wish || '', villain: b.story.villain || b.story.villain_wish || '', npc: b.story.npc || '',
  players: b.players.filter(p => named(p)).map(p => ({id: p.id, color: p.hero.color || '', name: named(p), age: parseInt(p.age) || 0, kind: p.kind || '', look: p.look || '', like: p.lookMode || '', hero: p.hero.name || named(p), role: p.hero.role || '', item: p.hero.item || '', traits: (p.hero.traits || []).map(v => HERO.find(q => q.k === 'traits').o.find(o => o[0] === v)?.[1].toLowerCase() || v).join(', ')}))
};

/* фото уменьшаем до 1600 точек: для портретов этого хватает, база бесплатная, а заодно пропадают координаты съёмки */
export async function shrink(f) {
  const bmp = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', .85);
}

/* ---------- форма ---------- */
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value' || k === 'checked') e[k] = v; else e.setAttribute(k, v === true ? '' : v) }
  e.append(...kids.flat().filter(x => x != null && x !== false)); return e;
}
let n = 0;
/* Карточка клиента у автора: те же поля, что в начале анкеты */
export function drawClient(box, b, {lang, list, changed, named}) {
  const i = at(lang);
  box.replaceChildren(...[{k: 'name', t: 't', l: UI.pname, list}, ...CONTACT].map(q => { const id = 'b' + ++n, e = h('input', {id, type: q.t === 't' ? 'text' : q.t, list: q.list, maxlength: 200, autocomplete: 'off', placeholder: q.ph?.[i], value: b.client[q.k] ?? '',
    oninput: () => { if (e.value.trim()) b.client[q.k] = e.value; else delete b.client[q.k]; changed(); if (q.k === 'name') named(e.value) }}); return h('div', {class: q.list ? 'q full' : 'q'}, h('label', {for: id}, q.l[i]), e) }));
}
/* read: ответы показаны текстом, у каждого вопроса карандаш (read рисует его значок); pos.all открывает правку всего раздела.
   idea(поле, участник, нужен ли возврат) у автора добавляет к имени героя кнопку «Предложить».
   pos: {step, cur}; changed вызываем после каждой правки, redraw перерисовывает шаг. extra(p) добавляет своё под участником */
export function drawStep(box, b, pos, opt) {
  const {lang, changed, extra, miss, noClient, read, idea} = opt;
  const i = at(lang), t = tr(lang), redraw = () => drawStep(box, b, pos, opt);
  const chips = (names, on, click, label) => { const g = h('div', {class: 'picks', role: 'group', 'aria-labelledby': label}, names.map(([v, name]) => h('button', {type: 'button', class: 'pick', 'aria-pressed': String(on(v)), onclick: () => { click(v); [...g.children].forEach((x, j) => x.setAttribute('aria-pressed', String(on(names[j][0])))); changed() }}, name))); return g };
  const input = (o, q, id, bad) => {
    const area = q.t === 'a', e = h(area ? 'textarea' : 'input', {id, rows: area ? 2 : null, type: area ? null : ({n: 'number', d: 'date', email: 'email', tel: 'tel'})[q.t] || 'text', min: q.t === 'n' ? 1 : null, max: q.t === 'n' ? 120 : null, maxlength: 3000, placeholder: q.ph?.[i], value: o[q.k] ?? '', 'aria-invalid': bad && !String(o[q.k] ?? '').trim() ? 'true' : null,
      oninput: () => { if (e.value.trim()) { o[q.k] = e.value; e.removeAttribute('aria-invalid') } else delete o[q.k]; q.on?.(); changed() }}); return e;
  };
  /* вопрос для чтения: keys — где лежит ответ, по ним «Отменить» возвращает прежний */
  const still = read && !pos.all; let shut = null;
  const block = (label, value, keys, make) => {
    if (!still) return make();
    const row = h('div', {class: 'ans'}), view = focus => {
      const v = value(), b = h('button', {type: 'button', class: 'btn ico', title: t('edit'), 'aria-label': `${t('edit')}: ${label}`, onclick: edit}, read());
      row.className = 'ans'; row.replaceChildren(h('div', {class: 'ask'}, label), h('div', {class: v ? 'val' : 'val none'}, v || t('none')), b); if (focus === true) b.focus();
    };
    const edit = () => {
      shut?.(); shut = view; const was = keys.map(([o, k]) => structuredClone(o[k]));
      /* смена основного мира меняет и соседний ответ */
      const close = () => { shut = null; for (const x of box.querySelectorAll('.ans')) if (x !== row) x.show(); view(true) }, undo = () => { keys.forEach(([o, k], j) => { if (was[j] === undefined) delete o[k]; else o[k] = was[j] }); changed(); if (pos.step === 2) redraw(); close() };
      row.className = 'ans on'; row.replaceChildren(make(), h('div', {class: 'acts'}, h('button', {type: 'button', class: 'btn sm dark', onclick: close}, t('done')), h('button', {type: 'button', class: 'btn sm', onclick: undo}, t('undo'))));
      row.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); undo() } else if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); close() } };
      (row.querySelector('.pick[aria-pressed=true]') || row.querySelector('input,textarea,.pick'))?.focus();
    };
    row.show = view; view(); return row;
  };
  const said = (o, q) => [q.o ? [o[q.k] ?? []].flat().map(v => q.o.find(x => x[0] === v)?.[i] || v).join(', ') : q.t === 'd' && o[q.k] ? new Date(o[q.k] + 'T12:00').toLocaleDateString(LANGS[i][0], {day: 'numeric', month: 'long', year: 'numeric'}) : String(o[q.k] ?? '').trim(), q.own && o[q.k + '_own']].filter(Boolean).join(', ');
  const field = (o, q, bad) => block(q.l[i], () => said(o, q), [[o, q.k], ...q.own ? [[o, q.k + '_own']] : []], () => ask(o, q, bad)), pair = (...kids) => still ? kids : h('div', {class: 'two'}, kids);
  const ask = (o, q, bad) => {
    const id = 'b' + ++n, hint = q.h && h('p', {class: 'hint'}, q.h[i]);
    if (!q.o) return h('div', {class: 'q'}, h('label', {for: id}, q.l[i]), hint, q.idea && idea ? idea(input(o, q, id, bad), p, !still) : input(o, q, id, bad));
    const multi = q.t === 'm', on = v => multi ? !!o[q.k]?.includes(v) : o[q.k] === v;
    const own = q.own && h('input', {type: 'text', maxlength: 500, placeholder: q.own[i], 'aria-label': q.own[i], value: o[q.k + '_own'] ?? '', oninput: () => { if (own.value.trim()) { o[q.k + '_own'] = own.value; if (!multi && o[q.k]) { delete o[q.k]; [...row.children].forEach(x => x.setAttribute('aria-pressed', 'false')) } } else delete o[q.k + '_own']; changed() }});
    const row = chips(q.o.map(x => [x[0], x[i]]), on, v => {
      if (multi) { const a = o[q.k] || []; o[q.k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; if (!o[q.k].length) delete o[q.k] }
      else { on(v) ? delete o[q.k] : o[q.k] = v; if (own && o[q.k]) { delete o[q.k + '_own']; own.value = '' } }
    }, id);
    return h('div', {class: 'q'}, h('div', {class: 'lab', id}, q.l[i], multi && h('small', {}, ' ' + t('many'))), hint, row, own);
  };
  const all = (o, qs, bad) => qs.map(q => field(o, q, bad)), name = (p, j) => named(p) || `${t('person')} ${j + 1}`;
  pos.cur = Math.min(pos.cur || 0, b.players.length - 1);
  const people = () => h('div', {class: 'picks who', role: 'group', 'aria-label': t('steps', 2)}, b.players.map((p, j) => h('button', {type: 'button', class: 'pick', 'aria-pressed': String(j === pos.cur), onclick: () => { pos.cur = j; redraw(); box.querySelectorAll('.who .pick')[j]?.focus({preventScroll: true}) }}, name(p, j))),
    b.players.length < 12 && h('button', {type: 'button', class: 'pick add', onclick: () => { b.players.push(person()); pos.cur = b.players.length - 1; pos.fold = false; if (read) pos.all = true; changed(); redraw(); box.querySelector('.two input')?.focus() }}, '+ ' + t('add')));
  const p = b.players[pos.cur], gm = () => block(t('gm'), () => b.gm === 'ext' ? t('ext') : b.players.some(x => x.id === b.gm) ? name(b.players.find(x => x.id === b.gm), b.players.findIndex(x => x.id === b.gm)) : '', [[b, 'gm']], () => { const id = 'b' + ++n; return h('div', {class: 'q'}, h('div', {class: 'lab', id}, t('gm')), h('p', {class: 'hint'}, t('gmh')), chips([...b.players.map((x, j) => [x.id, name(x, j)]), ['ext', t('ext')]], v => b.gm === v, v => b.gm = b.gm === v ? '' : v, id)) });
  /* pick: первый мир основной, остальные дают элементы */
  const worldName = k => WORLDS.find(w => w[0] === k)?.[i + 1];
  const mainWorld = () => { const id = 'b' + ++n; return h('div', {class: 'duo'}, h('div', {class: 'q'}, h('div', {class: 'lab', id}, t('world')), chips(WORLDS.map(w => [w[0], w[i + 1]]), v => b.world.pick[0] === v, v => {
    const [now, ...also] = b.world.pick; b.world.main = true;
    b.world.pick = now === v ? [] : v === 'any' ? [v] : [v, ...also.filter(x => x !== v)]; queueMicrotask(refreshAlso);
  }, id)), ask(b.world, WORLD[0], miss && !b.world.pick.length)) };
  const alsoWorlds = () => { const e = h('div', {class: 'q', 'data-also': true}); fillAlso(e); return e };
  const fillAlso = e => {
    const id = 'b' + ++n, main = b.world.pick[0], ready = main && main !== 'any';
    e.replaceChildren(h('div', {class: 'lab', id}, t('also')), h('p', {class: 'hint'}, t(ready ? 'alsoh' : 'alsono')),
      ...ready ? [chips(WORLDS.filter(w => w[0] !== 'any' && w[0] !== main).map(w => [w[0], w[i + 1]]), v => b.world.pick.indexOf(v) > 0, v => { const also = b.world.pick.slice(1); b.world.main = true; b.world.pick = [main, ...(also.includes(v) ? also.filter(x => x !== v) : [...also, v].slice(-2))] }, id)] : []);
  };
  const refreshAlso = () => { const e = box.querySelector('[data-also]'); if (e) fillAlso(e) };
  let sure = 0;
  const brief = () => [name(p, pos.cur), p.age, p.rel?.trim()].filter(Boolean).join(' · ');
  const VIEW = [
    () => [!noClient && h('div', {class: 'grp'}, field(b.client, {k: 'name', l: UI.you}, miss), h('div', {class: 'q'}, h('div', {class: 'lab'}, t('contact')), h('p', {class: 'hint' + (miss && !contacts(b.client).length ? ' fa' : '')}, t('one')), h('div', {class: 'two'}, all(b.client, CONTACT.map(q => ({...q, on: () => box.querySelector('.hint').classList.toggle('fa', !!miss && !contacts(b.client).length)})))))), h('div', {class: 'grp'}, all(b.event, EVENT))],
    () => [h('div', {class: 'grp'}, block(t('world'), () => [worldName(b.world.pick[0]), b.world.custom].filter(Boolean).join(' + '), [[b.world, 'pick'], [b.world, 'custom']], mainWorld), block(t('also'), () => b.world.pick.slice(1).map(worldName).join(', '), [[b.world, 'pick']], alsoWorlds), field(b.world, WORLD[1])), h('div', {class: 'grp'}, all(b.world, WORLD.slice(2)))],
    /* сначала человек (можно свернуть, выбор помним при переходе к другому), потом его герой */
    () => [people(), h('details', {class: 'human', open: !pos.fold || !!miss, ontoggle: e => { pos.fold = !e.target.open; e.target.querySelector('small').textContent = brief() }}, h('summary', {}, h('h3', {}, t('human')), h('small', {}, brief())), h('div', {class: 'grp'}, pair(field(p, {k: 'name', l: UI.pname, on: () => { box.querySelectorAll('.who .pick')[pos.cur].textContent = name(p, pos.cur) }}, miss), field(p, PERSON[0], miss)), all(p, PERSON.slice(1, 5)), extra?.(p))),
      h('div', {class: 'grp'}, h('h3', {}, t('hero')), all(p, PERSON.slice(5)), all(p.hero, HERO), field(p, LVL),
      !still && b.players.length > 1 && h('button', {type: 'button', class: 'btn sm', onclick: e => { if (!sure) { sure = 1; e.target.textContent = t('sure'); return } b.players.splice(pos.cur, 1); if (b.gm === p.id) b.gm = ''; changed(); redraw() }}, t('del')))],
    () => [h('div', {class: 'grp'}, all(b.story, STORY), extra?.(null)), h('div', {class: 'grp'}, h('h3', {}, t('play')), gm(), all(b.play, PLAY))],
  ];
  const mode = read && h('button', {type: 'button', class: 'btn sm mode', onclick: () => { pos.all = !pos.all; redraw(); box.querySelector('.mode').focus() }}, pos.all ? t('done') : [read(), t('editAll')]);
  box.classList.toggle('still', !!still); box.replaceChildren(...[mode, ...VIEW[pos.step]()].filter(Boolean));
}
