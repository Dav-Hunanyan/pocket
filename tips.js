// Pocket 2.15: tip of the day. One line from a great mind each day; it disappears after reading and comes back tomorrow with a new one.
// Only the date of the last closed tip is kept (localStorage "pocket.tip"), apart from the data. Quotes are from works in the public domain;
// some English lines are in slightly modern wording, the other languages are Pocket's own translations.
"use strict";

// who and where: [en, hy, ru, es], "Author|Work"
const TIP_SRC = {
  fw: ["Benjamin Franklin|The Way to Wealth, 1758", "Բենջամին Ֆրանկլին|«Հարստության ճանապարհը», 1758", "Бенджамин Франклин|«Путь к богатству», 1758", "Benjamin Franklin|El camino a la riqueza, 1758"],
  fp: ["Benjamin Franklin|Poor Richard's Almanack", "Բենջամին Ֆրանկլին|«Խեղճ Ռիչարդի ալմանախը»", "Бенджамин Франклин|«Альманах бедного Ричарда»", "Benjamin Franklin|Almanaque del pobre Richard"],
  fy: ["Benjamin Franklin|Advice to a Young Tradesman, 1748", "Բենջամին Ֆրանկլին|«Խորհուրդ երիտասարդ առևտրականին», 1748", "Бенджамин Франклин|«Совет молодому торговцу», 1748", "Benjamin Franklin|Consejos a un joven comerciante, 1748"],
  se: ["Seneca|Letters to Lucilius", "Սենեկա|«Նամակներ Լուցիլիուսին»", "Сенека|«Письма к Луцилию»", "Séneca|Cartas a Lucilio"],
  ma: ["Marcus Aurelius|Meditations", "Մարկոս Ավրելիոս|«Խորհրդածություններ»", "Марк Аврелий|«Размышления»", "Marco Aurelio|Meditaciones"],
  en: ["Epictetus|Enchiridion", "Էպիկտետոս|«Ձեռնարկ»", "Эпиктет|«Энхиридион»", "Epicteto|Enquiridión"],
  ed: ["Epictetus|Discourses", "Էպիկտետոս|«Զրույցներ»", "Эпиктет|«Беседы»", "Epicteto|Disertaciones"],
  ep: ["Epicurus|Vatican Sayings", "Էպիկուրոս|«Վատիկանյան ասույթներ»", "Эпикур|«Ватиканские изречения»", "Epicuro|Sentencias vaticanas"],
  es: ["Epicurus|quoted in Seneca's Letters", "Էպիկուրոս|մեջբերված Սենեկայի «Նամակներում»", "Эпикур|цитата в «Письмах» Сенеки", "Epicuro|citado en las Cartas de Séneca"],
  ar: ["Aristotle|Nicomachean Ethics", "Արիստոտել|«Նիկոմաքյան էթիկա»", "Аристотель|«Никомахова этика»", "Aristóteles|Ética a Nicómaco"],
  pl: ["Plato|The Republic", "Պլատոն|«Պետություն»", "Платон|«Государство»", "Platón|La República"],
  so: ["Socrates|in Plato's Apology", "Սոկրատես|Պլատոնի «Ապոլոգիա»", "Сократ|«Апология» Платона", "Sócrates|en la Apología de Platón"],
  co: ["Confucius|The Analects", "Կոնֆուցիուս|«Լուն Յու»", "Конфуций|«Лунь юй»", "Confucio|Analectas"],
  la: ["Lao Tzu|Tao Te Ching", "Լաո Ցզի|«Դաո դե ցզին»", "Лао-цзы|«Дао дэ цзин»", "Lao-Tse|Tao Te Ching"],
  ci: ["Cicero|Stoic Paradoxes", "Ցիցերոն|«Ստոիկյան պարադոքսներ»", "Цицерон|«Парадоксы стоиков»", "Cicerón|Paradojas de los estoicos"],
  ca: ["Cato the Elder|in Plutarch's Lives", "Կատոն Ավագ|Պլուտարքոսի «Կենսագրություններ»", "Катон Старший|«Жизнеописания» Плутарха", "Catón el Viejo|en las Vidas de Plutarco"],
  he: ["Horace|Epistles", "Հորացիոս|«Նամակներ»", "Гораций|«Послания»", "Horacio|Epístolas"],
  ho: ["Horace|Odes", "Հորացիոս|«Ներբողներ»", "Гораций|«Оды»", "Horacio|Odas"],
  vi: ["Virgil|Aeneid", "Վերգիլիոս|«Էնեական»", "Вергилий|«Энеида»", "Virgilio|Eneida"],
  ov: ["Ovid|Letters from the Black Sea", "Օվիդիոս|«Նամակներ Պոնտոսից»", "Овидий|«Письма с Понта»", "Ovidio|Pónticas"],
  pu: ["Publilius Syrus|Sentences", "Պուբլիլիոս Սիրոս|«Ասույթներ»", "Публилий Сир|«Сентенции»", "Publilio Siro|Sentencias"],
  mo: ["Michel de Montaigne|Essays", "Միշել դը Մոնտեն|«Փորձեր»", "Мишель де Монтень|«Опыты»", "Michel de Montaigne|Ensayos"],
  bc: ["Francis Bacon|Essays", "Ֆրենսիս Բեկոն|«Փորձեր»", "Фрэнсис Бэкон|«Опыты»", "Francis Bacon|Ensayos"],
  ba: ["Francis Bacon|Apophthegms", "Ֆրենսիս Բեկոն|«Ասույթներ»", "Фрэнсис Бэкон|«Апофегмы»", "Francis Bacon|Apotegmas"],
  sm: ["Adam Smith|The Theory of Moral Sentiments, 1759", "Ադամ Սմիթ|«Բարոյական զգացմունքների տեսություն», 1759", "Адам Смит|«Теория нравственных чувств», 1759", "Adam Smith|La teoría de los sentimientos morales, 1759"],
  sw: ["Adam Smith|The Wealth of Nations, 1776", "Ադամ Սմիթ|«Ազգերի հարստությունը», 1776", "Адам Смит|«Богатство народов», 1776", "Adam Smith|La riqueza de las naciones, 1776"],
  sh: ["William Shakespeare|Hamlet", "Ուիլյամ Շեքսպիր|«Համլետ»", "Уильям Шекспир|«Гамлет»", "William Shakespeare|Hamlet"],
  s2: ["William Shakespeare|Measure for Measure", "Ուիլյամ Շեքսպիր|«Չափն ընդդեմ չափի»", "Уильям Шекспир|«Мера за меру»", "William Shakespeare|Medida por medida"],
  s5: ["William Shakespeare|Henry V", "Ուիլյամ Շեքսպիր|«Հենրի V»", "Уильям Шекспир|«Генрих V»", "William Shakespeare|Enrique V"],
  di: ["Charles Dickens|David Copperfield", "Չարլզ Դիքենս|«Դավիթ Կոպերֆիլդ»", "Чарльз Диккенс|«Дэвид Копперфилд»", "Charles Dickens|David Copperfield"],
  th: ["Henry David Thoreau|Walden, 1854", "Հենրի Դեյվիդ Թորո|«Ուոլդեն», 1854", "Генри Дэвид Торо|«Уолден», 1854", "Henry David Thoreau|Walden, 1854"],
  em: ["Ralph Waldo Emerson|Essays, 1841", "Ռալֆ Ուոլդո Էմերսոն|«Էսսեներ», 1841", "Ральф Уолдо Эмерсон|«Эссе», 1841", "Ralph Waldo Emerson|Ensayos, 1841"],
  ec: ["Ralph Waldo Emerson|The Conduct of Life, 1860", "Ռալֆ Ուոլդո Էմերսոն|«Կյանքի վարքը», 1860", "Ральф Уолдо Эмерсон|«Образ жизни», 1860", "Ralph Waldo Emerson|La conducta de la vida, 1860"],
  jo: ["Samuel Johnson|letter to James Boswell, 1782", "Սեմյուել Ջոնսոն|նամակ Ջեյմս Բոսուելին, 1782", "Сэмюэл Джонсон|письмо Джеймсу Босуэллу, 1782", "Samuel Johnson|carta a James Boswell, 1782"],
  jr: ["Samuel Johnson|Rasselas, 1759", "Սեմյուել Ջոնսոն|«Ռասելաս», 1759", "Сэмюэл Джонсон|«Расселас», 1759", "Samuel Johnson|Rasselas, 1759"],
  sc: ["Arthur Schopenhauer|Parerga and Paralipomena, 1851", "Արթուր Շոպենհաուեր|«Պարերգա և պարալիպոմենա», 1851", "Артур Шопенгауэр|«Парерга и Паралипомена», 1851", "Arthur Schopenhauer|Parerga y paralipómena, 1851"],
  go: ["Johann Wolfgang von Goethe|Wilhelm Meister's Journeyman Years", "Յոհան Վոլֆգանգ Գյոթե|«Վիլհելմ Մայստերի թափառումների տարիները»", "Иоганн Вольфганг Гёте|«Годы странствий Вильгельма Мейстера»", "Johann Wolfgang von Goethe|Los años itinerantes de Wilhelm Meister"],
  pa: ["Louis Pasteur|lecture in Lille, 1854", "Լուի Պաստյոր|դասախոսություն Լիլում, 1854", "Луи Пастер|лекция в Лилле, 1854", "Louis Pasteur|conferencia en Lille, 1854"],
  ps: ["Blaise Pascal|Pensées", "Բլեզ Պասկալ|«Մտքեր»", "Блез Паскаль|«Мысли»", "Blaise Pascal|Pensamientos"],
  de: ["René Descartes|Discourse on the Method, 1637", "Ռենե Դեկարտ|«Դատողություն մեթոդի մասին», 1637", "Рене Декарт|«Рассуждение о методе», 1637", "René Descartes|Discurso del método, 1637"],
  lr: ["François de La Rochefoucauld|Maxims", "Ֆրանսուա դը Լառոշֆուկո|«Մաքսիմներ»", "Франсуа де Ларошфуко|«Максимы»", "François de La Rochefoucauld|Máximas"],
  lf: ["Jean de La Fontaine|Fables", "Ժան դը Լաֆոնտեն|«Առակներ»", "Жан де Лафонтен|«Басни»", "Jean de La Fontaine|Fábulas"],
  vo: ["Voltaire|Candide, 1759", "Վոլտեր|«Կանդիդ», 1759", "Вольтер|«Кандид», 1759", "Voltaire|Cándido, 1759"],
  to: ["Leo Tolstoy|War and Peace", "Լև Տոլստոյ|«Պատերազմ և խաղաղություն»", "Лев Толстой|«Война и мир»", "León Tolstói|Guerra y paz"],
  ro: ["Theodore Roosevelt|The Strenuous Life, 1899", "Թեոդոր Ռուզվելտ|«Եռանդուն կյանք», 1899", "Теодор Рузвельт|«Напряжённая жизнь», 1899", "Theodore Roosevelt|La vida intensa, 1899"],
  dg: ["Frederick Douglass|speech, 1857", "Ֆրեդերիկ Դուգլաս|ելույթ, 1857", "Фредерик Дуглас|речь, 1857", "Frederick Douglass|discurso, 1857"],
  ne: ["Isaac Newton|letter to Robert Hooke, 1675", "Իսահակ Նյուտոն|նամակ Ռոբերտ Հուկին, 1675", "Исаак Ньютон|письмо Роберту Гуку, 1675", "Isaac Newton|carta a Robert Hooke, 1675"],
  ye: ["Yeghishe|History of Vardan and the Armenian War", "Եղիշե|«Վարդանի և հայոց պատերազմի մասին»", "Егише|«О Вардане и войне армянской»", "Yeghishe|Historia de Vardan y de la guerra armenia"],
  me: ["Proverbs 1:2|by tradition, the first sentence written in Armenian letters", "Առակաց 1։2|ըստ ավանդության՝ հայերեն տառերով գրված առաջին նախադասությունը", "Притчи 1:2|по преданию, первая фраза, записанная армянскими буквами", "Proverbios 1:2|según la tradición, la primera frase escrita con letras armenias"]
};

// "try it today", Pocket's own words: [en, hy, ru, es]
const TIP_TRY = {
  a: ["Look at your three smallest expenses this week. Would you buy them again?", "Նայիր այս շաբաթվա քո երեք ամենափոքր ծախսերին։ Նորից կգնեի՞ր։", "Посмотрите на три самые мелкие траты за неделю. Купили бы снова?", "Mira tus tres gastos más pequeños de la semana. ¿Los harías otra vez?"],
  b: ["Put a small amount aside today, even 500 ֏.", "Այսօր մի փոքր գումար մի կողմ դիր, թեկուզ 500 ֏։", "Отложите сегодня немного, хотя бы 500 ֏.", "Aparta hoy una pequeña cantidad, aunque sean 500 ֏."],
  c: ["Check if you owe anyone, and plan one payment.", "Ստուգիր՝ որևէ մեկին պարտք ունե՞ս, և պլանավորիր մեկ վճարում։", "Проверьте, должны ли вы кому-то, и запланируйте один платёж.", "Mira si debes algo a alguien y planea un pago."],
  d: ["Want to buy something? Wait one day first.", "Ուզում ես ինչ-որ բա՞ն գնել։ Սկզբում մեկ օր սպասիր։", "Хотите что-то купить? Сначала подождите день.", "¿Quieres comprar algo? Espera antes un día."],
  e: ["Before you pay for something today, ask: do I need it?", "Այսօր որևէ բանի համար վճարելուց առաջ հարցրու՝ ինձ պե՞տք է սա։", "Прежде чем за что-то заплатить, спросите: мне это нужно?", "Antes de pagar algo hoy, pregúntate: ¿lo necesito?"],
  f: ["Name three things you already have and like.", "Նշիր երեք բան, որ արդեն ունես և սիրում ես։", "Назовите три вещи, которые у вас уже есть и вам нравятся.", "Nombra tres cosas que ya tienes y te gustan."],
  g: ["Start one thing you keep putting off. Ten minutes is enough.", "Սկսիր մի գործ, որը անընդհատ հետաձգում ես։ Տասը րոպեն բավական է։", "Начните дело, которое всё откладываете. Хватит десяти минут.", "Empieza algo que siempre aplazas. Bastan diez minutos."],
  h: ["Put your phone away for 30 minutes and do one thing.", "30 րոպե մի կողմ դիր հեռախոսը և արա մեկ գործ։", "Уберите телефон на 30 минут и займитесь одним делом.", "Deja el teléfono 30 minutos y haz una sola cosa."],
  i: ["Finish one small thing before you start another.", "Ավարտիր մի փոքր գործ, նոր սկսիր մյուսը։", "Закончите одно маленькое дело, прежде чем начать другое.", "Termina una cosa pequeña antes de empezar otra."],
  j: ["Do one good habit today, even for two minutes.", "Այսօր արա մեկ լավ սովորություն, թեկուզ երկու րոպե։", "Уделите сегодня хорошей привычке хотя бы две минуты.", "Practica hoy un buen hábito, aunque sean dos minutos."],
  k: ["Learn one new thing and write it in a note.", "Սովորիր մի նոր բան և գրիր նշումներում։", "Узнайте что-то новое и запишите в заметку.", "Aprende algo nuevo y escríbelo en una nota."],
  l: ["Write to a friend you haven't talked to for a while.", "Գրիր ընկերոջ, ում հետ վաղուց չես խոսել։", "Напишите другу, с которым давно не общались.", "Escribe a un amigo con quien hace tiempo no hablas."],
  m: ["If something annoys you today, wait ten minutes before you answer.", "Եթե այսօր ինչ-որ բան քեզ նյարդայնացնի, պատասխանելուց առաջ տասը րոպե սպասիր։", "Если сегодня что-то разозлит, подождите десять минут, прежде чем отвечать.", "Si algo te molesta hoy, espera diez minutos antes de responder."],
  n: ["Write down one worry. Is it really happening today?", "Գրիր մի մտահոգություն։ Այն իրո՞ք այսօր է կատարվում։", "Запишите одну тревогу. Это правда происходит сегодня?", "Escribe una preocupación. ¿De verdad está pasando hoy?"],
  o: ["Choose one thing you can change today and let the rest be.", "Ընտրիր մի բան, որ այսօր կարող ես փոխել, մնացածը թող։", "Выберите одно, что можете изменить сегодня, а остальное отпустите.", "Elige una cosa que puedas cambiar hoy y deja lo demás."],
  p: ["Go for a 15-minute walk.", "Գնա 15 րոպե քայլելու։", "Прогуляйтесь 15 минут.", "Sal a caminar 15 minutos."],
  q: ["Do one kind thing and don't mention it.", "Արա մի բարի գործ և ոչ ոքի մի ասա։", "Сделайте одно доброе дело и никому не говорите.", "Haz algo amable y no lo cuentes."],
  r: ["Say \"I don't know\" today when it's true.", "Այսօր ասա «չգիտեմ», երբ դա ճիշտ է։", "Скажите сегодня «не знаю», когда это правда.", "Di hoy «no lo sé» cuando sea verdad."],
  s: ["Write your main goal for this month in one sentence.", "Մեկ նախադասությամբ գրիր այս ամսվա գլխավոր նպատակդ։", "Запишите главную цель месяца одним предложением.", "Escribe en una frase tu objetivo principal del mes."],
  t: ["Remove one thing you don't use, or one app.", "Ազատվիր մի իրից կամ հավելվածից, որը չես օգտագործում։", "Избавьтесь от одной ненужной вещи или приложения.", "Quita una cosa o una app que no uses."],
  u: ["Do one thing today that makes you a little nervous.", "Այսօր արա մի բան, որից մի քիչ լարվում ես։", "Сделайте сегодня то, от чего немного волнуетесь.", "Haz hoy algo que te ponga un poco nervioso."],
  v: ["Sit quietly for five minutes without a screen.", "Հինգ րոպե հանգիստ նստիր՝ առանց էկրանի։", "Посидите пять минут в тишине, без экрана.", "Siéntate en silencio cinco minutos, sin pantallas."],
  w: ["Check how much of this month's budget is left.", "Ստուգիր՝ այս ամսվա բյուջեից որքան է մնացել։", "Проверьте, сколько осталось от бюджета на месяц.", "Mira cuánto queda del presupuesto de este mes."],
  x: ["Think of one mistake. What did it teach you?", "Հիշիր մի սխալ։ Ի՞նչ սովորեցրեց քեզ։", "Вспомните одну ошибку. Чему она научила?", "Piensa en un error. ¿Qué te enseñó?"],
  y: ["Spend 20 minutes on a skill that can earn you money.", "20 րոպե հատկացրու մի հմտության, որը կարող է գումար բերել։", "Уделите 20 минут навыку, который может приносить деньги.", "Dedica 20 minutos a una habilidad que pueda darte ingresos."],
  z: ["Enjoy one ordinary moment today without hurrying.", "Այսօր վայելիր մի սովորական պահ՝ առանց շտապելու։", "Насладитесь сегодня одним обычным моментом без спешки.", "Disfruta hoy de un momento corriente, sin prisa."]
};

// [source, try, en, hy, ru, es]
const TIP_MONEY = [
  ["fw", "a", "Beware of little expenses; a small leak will sink a great ship.", "Զգուշացիր փոքր ծախսերից. փոքր ճեղքն էլ կխորտակի մեծ նավը։", "Остерегайтесь мелких расходов: малая течь потопит большой корабль.", "Cuidado con los pequeños gastos: una pequeña fuga hunde un gran barco."],
  ["ci", "b", "People do not understand how great an income thrift is.", "Մարդիկ չեն հասկանում, թե որքան մեծ եկամուտ է խնայողությունը։", "Люди не понимают, какой большой доход — бережливость.", "Los hombres no comprenden qué gran renta es el ahorro."],
  ["th", "t", "A man is rich in proportion to the number of things which he can afford to let alone.", "Մարդը հարուստ է այնքան, որքան շատ բաներից կարող է հրաժարվել։", "Человек богат настолько, насколько много вещей он может оставить в покое.", "Un hombre es rico en proporción a las cosas de las que puede prescindir."],
  ["jo", "w", "Resolve not to be poor: whatever you have, spend less.", "Որոշիր աղքատ չլինել. որքան էլ ունենաս, ավելի քիչ ծախսիր։", "Решите не быть бедным: сколько бы у вас ни было, тратьте меньше.", "Decide no ser pobre: tengas lo que tengas, gasta menos."],
  ["fw", "b", "If you would be wealthy, think of saving as well as of getting.", "Եթե ուզում ես հարուստ լինել, մտածիր ոչ միայն վաստակելու, այլև խնայելու մասին։", "Хотите быть богатым — думайте не только о том, как заработать, но и как сберечь.", "Si quieres ser rico, piensa en ahorrar tanto como en ganar."],
  ["se", "f", "It is not the man who has too little, but the man who craves more, that is poor.", "Աղքատ է ոչ թե նա, ով քիչ ունի, այլ նա, ով ավելին է տենչում։", "Беден не тот, у кого мало, а тот, кто хочет большего.", "No es pobre el que tiene poco, sino el que desea más."],
  ["ca", "e", "What you do not need is expensive, even if it costs a penny.", "Այն, ինչ քեզ պետք չէ, թանկ է, նույնիսկ եթե մեկ կոպեկ արժե։", "То, что вам не нужно, дорого, даже если стоит копейку.", "Lo que no necesitas es caro, aunque cueste un céntimo."],
  ["fw", "c", "Rather go to bed supperless than rise in debt.", "Ավելի լավ է անընթրիք քնել, քան պարտքով արթնանալ։", "Лучше лечь спать без ужина, чем проснуться в долгах.", "Más vale acostarse sin cenar que levantarse con deudas."],
  ["sm", "c", "What can be added to the happiness of the man who is in health, who is out of debt, and has a clear conscience?", "Ի՞նչ կարելի է ավելացնել այն մարդու երջանկությանը, ով առողջ է, պարտք չունի և խիղճը մաքուր է։", "Что можно добавить к счастью человека, который здоров, не имеет долгов и у которого чистая совесть?", "¿Qué puede añadirse a la felicidad del hombre que tiene salud, no tiene deudas y tiene la conciencia limpia?"],
  ["ep", "f", "Nothing is enough for the man to whom enough is too little.", "Ոչինչ բավական չէ նրան, ում համար բավականը քիչ է։", "Ничего не достаточно тому, кому достаточного мало.", "Nada es suficiente para quien lo suficiente es poco."],
  ["fw", "d", "It is easier to suppress the first desire than to satisfy all that follow it.", "Ավելի հեշտ է զսպել առաջին ցանկությունը, քան բավարարել բոլոր հաջորդները։", "Легче подавить первое желание, чем удовлетворить все следующие.", "Es más fácil contener el primer deseo que satisfacer todos los que le siguen."],
  ["di", "w", "Annual income twenty pounds, annual expenditure nineteen pounds nineteen and six, result happiness.", "Տարեկան եկամուտը քսան ֆունտ, ծախսը՝ մի փոքր պակաս քսանից. արդյունքը՝ երջանկություն։", "Годовой доход двадцать фунтов, расход чуть меньше двадцати — в итоге счастье.", "Ingreso anual, veinte libras; gasto anual, algo menos de veinte. Resultado: felicidad."],
  ["he", "s", "Money is either our master or our slave.", "Փողը կա՛մ մեր տերն է, կա՛մ մեր ծառան։", "Деньги либо господин, либо слуга.", "El dinero es nuestro amo o nuestro esclavo."],
  ["fw", "d", "Buy what you have no need of, and before long you will sell your necessaries.", "Գնիր այն, ինչ քեզ պետք չէ, և շուտով կվաճառես անհրաժեշտը։", "Покупайте ненужное — и скоро продадите необходимое.", "Compra lo que no necesitas y pronto venderás lo necesario."],
  ["sc", "f", "Wealth is like sea water: the more you drink, the thirstier you become.", "Հարստությունը ծովի ջրի պես է. որքան շատ ես խմում, այնքան ավելի ես ծարավում։", "Богатство подобно морской воде: чем больше пьёшь, тем сильнее жажда.", "La riqueza es como el agua de mar: cuanto más se bebe, más sed se tiene."],
  ["th", "e", "The cost of a thing is the amount of life which is required to be exchanged for it.", "Իրի գինը կյանքի այն մասն է, որ տալիս ես դրա դիմաց։", "Цена вещи — это количество жизни, которое вы за неё отдаёте.", "El precio de una cosa es la cantidad de vida que hay que dar a cambio."],
  ["fw", "c", "If you would know the value of money, go and try to borrow some.", "Եթե ուզում ես իմանալ փողի արժեքը, փորձիր պարտք վերցնել։", "Хотите узнать цену деньгам — попробуйте взять взаймы.", "Si quieres saber lo que vale el dinero, intenta pedirlo prestado."],
  ["pu", "c", "For a free man, debt is bitter slavery.", "Ազատ մարդու համար պարտքը դառը ստրկություն է։", "Для свободного человека долг — горькое рабство.", "Para un hombre libre, la deuda es una amarga esclavitud."],
  ["ci", "d", "Not to be greedy is wealth; not to be always buying is an income.", "Ագահ չլինելը հարստություն է, անընդհատ չգնելը՝ եկամուտ։", "Не быть жадным — богатство; не быть охотником до покупок — доход.", "No ser codicioso es riqueza; no ser comprador es una renta."],
  ["la", "f", "He who knows he has enough is rich.", "Ով գիտի, որ իր ունեցածը բավական է, հարուստ է։", "Кто знает, что ему достаточно, тот богат.", "Quien sabe que tiene bastante es rico."],
  ["fy", "h", "Remember that time is money.", "Հիշի՛ր, որ ժամանակը փող է։", "Помните, что время — деньги.", "Recuerda que el tiempo es dinero."],
  ["sh", "c", "Neither a borrower nor a lender be; for loan oft loses both itself and friend.", "Ո՛չ պարտք վերցրու, ո՛չ էլ տուր. պարտքը հաճախ տանում է և՛ փողը, և՛ ընկերոջը։", "Не бери в долг и не давай: ссуда часто теряет и себя, и друга.", "No pidas prestado ni prestes: el préstamo suele perderse, y con él al amigo."],
  ["sw", "b", "Capitals are increased by parsimony, and diminished by prodigality and misconduct.", "Կապիտալն աճում է խնայողությամբ և պակասում շռայլությամբ ու սխալ վարքով։", "Капиталы растут от бережливости и убывают от расточительности и безрассудства.", "Los capitales aumentan con la sobriedad y disminuyen con el derroche y la mala conducta."],
  ["es", "d", "If you wish to make a man rich, do not add to his money, but subtract from his desires.", "Եթե ուզում ես մարդուն հարստացնել, մի՛ ավելացրու նրա փողը, պակասեցրու ցանկությունները։", "Хочешь сделать человека богатым — не прибавляй ему денег, а убавь желаний.", "Si quieres hacer rico a un hombre, no aumentes su dinero: reduce sus deseos."],
  ["ma", "q", "Receive wealth without arrogance, and be ready to let it go.", "Հարստությունն ընդունիր առանց ամբարտավանության և պատրաստ եղիր բաց թողնել։", "Принимай богатство без высокомерия и расставайся с ним легко.", "Recibe la riqueza sin arrogancia y déjala ir sin apego."],
  ["fw", "c", "Creditors have better memories than debtors.", "Պարտատերերն ավելի լավ հիշողություն ունեն, քան պարտապանները։", "У кредиторов память лучше, чем у должников.", "Los acreedores tienen mejor memoria que los deudores."],
  ["la", "f", "There is no greater misfortune than not knowing what is enough.", "Չկա ավելի մեծ դժբախտություն, քան չիմանալ, թե որն է բավականը։", "Нет большей беды, чем не знать, чего достаточно.", "No hay mayor desgracia que no saber qué es suficiente."],
  ["fw", "y", "He that has a trade has an estate.", "Ով արհեստ ունի, կարողություն ունի։", "У кого есть ремесло, у того есть имение.", "Quien tiene un oficio tiene una fortuna."],
  ["se", "e", "Set aside some days when you are content with the simplest and cheapest food, and ask yourself: is this what I feared?", "Առանձնացրու օրեր, երբ կբավարարվես ամենահասարակ ու էժան ուտելիքով, և հարցրու քեզ՝ սրանի՞ց էի վախենում։", "Отведи несколько дней, когда довольствуешься самой простой и дешёвой едой, и спроси себя: этого ли я боялся?", "Reserva unos días para contentarte con la comida más sencilla y barata, y pregúntate: ¿era esto lo que temía?"]
];
const TIP_LIFE = [
  ["se", "n", "We suffer more often in imagination than in reality.", "Մենք ավելի հաճախ տառապում ենք երևակայության մեջ, քան իրականում։", "Мы чаще страдаем в воображении, чем в действительности.", "Sufrimos más a menudo en la imaginación que en la realidad."],
  ["ma", "m", "The best way to avenge yourself is not to become like the wrongdoer.", "Վրեժի լավագույն ձևը չարիք անողին չնմանվելն է։", "Лучший способ отомстить — не уподобиться обидчику.", "La mejor venganza es no parecerse a quien hizo el mal."],
  ["co", "q", "What you do not want done to yourself, do not do to others.", "Ինչ չես ուզում, որ քեզ անեն, մի՛ արա ուրիշներին։", "Чего не желаешь себе, того не делай другим.", "Lo que no quieras para ti, no lo hagas a los demás."],
  ["me", "k", "To know wisdom and instruction; to perceive the words of understanding.", "Ճանաչել զիմաստութիւն եւ զխրատ, իմանալ զբանս հանճարոյ։", "Познать мудрость и наставление, понять изречения разума.", "Para conocer la sabiduría y la instrucción, para comprender las palabras de inteligencia."],
  ["la", "v", "He who knows others is wise; he who knows himself is enlightened.", "Ով ճանաչում է ուրիշներին, իմաստուն է. ով ճանաչում է իրեն, լուսավորված է։", "Знающий других мудр; знающий себя просветлён.", "Quien conoce a los demás es sabio; quien se conoce a sí mismo está iluminado."],
  ["so", "v", "The unexamined life is not worth living.", "Չքննված կյանքն ապրելու արժանի չէ։", "Неосмысленная жизнь не стоит того, чтобы жить.", "Una vida sin examen no merece ser vivida."],
  ["ep", "f", "Do not spoil what you have by desiring what you have not.", "Մի՛ փչացրու ունեցածդ՝ չունեցածդ տենչալով։", "Не порти то, что имеешь, желанием того, чего нет.", "No estropees lo que tienes deseando lo que no tienes."],
  ["fw", "h", "Do you love life? Then do not squander time, for that is the stuff life is made of.", "Սիրո՞ւմ ես կյանքը։ Ուրեմն ժամանակդ մի՛ վատնիր, որովհետև կյանքը հենց դրանից է կազմված։", "Любишь жизнь? Тогда не трать время впустую: из него она и состоит.", "¿Amas la vida? Entonces no malgastes el tiempo, porque de él está hecha."],
  ["ma", "f", "Very little is needed for living a happy life.", "Երջանիկ կյանքի համար շատ քիչ բան է պետք։", "Для счастливой жизни нужно совсем немного.", "Se necesita muy poco para vivir una vida feliz."],
  ["en", "o", "People are disturbed not by things, but by the views they take of them.", "Մարդկանց անհանգստացնում են ոչ թե իրերը, այլ դրանց մասին կարծիքները։", "Людей тревожат не сами вещи, а их представления о вещах.", "A los hombres no los perturban las cosas, sino la opinión que tienen de ellas."],
  ["em", "l", "The only way to have a friend is to be one.", "Ընկեր ունենալու միակ ձևը ընկեր լինելն է։", "Единственный способ иметь друга — быть им.", "La única manera de tener un amigo es serlo."],
  ["lr", "n", "We are never so happy, nor so unhappy, as we imagine.", "Մենք երբեք այնքան երջանիկ կամ դժբախտ չենք, որքան պատկերացնում ենք։", "Мы никогда не бываем так счастливы или так несчастны, как нам кажется.", "Nunca somos tan felices ni tan desdichados como imaginamos."],
  ["se", "z", "Nothing is ours, except time.", "Ոչինչ մերը չէ, բացի ժամանակից։", "Всё у нас чужое, лишь время наше.", "Nada es nuestro, salvo el tiempo."],
  ["co", "x", "When you have faults, do not fear to abandon them.", "Եթե թերություններ ունես, մի՛ վախեցիր ազատվել դրանցից։", "Имея недостатки, не бойся от них избавиться.", "Si tienes defectos, no temas corregirlos."],
  ["mo", "v", "The greatest thing in the world is to know how to belong to oneself.", "Աշխարհում ամենամեծ բանը ինքդ քեզ պատկանել իմանալն է։", "Самое великое на свете — уметь принадлежать себе.", "Lo más grande del mundo es saber ser de uno mismo."],
  ["ho", "z", "Seize the day; trust tomorrow as little as you can.", "Որսա օրը և հնարավորինս քիչ վստահիր վաղվան։", "Лови день и как можно меньше верь завтрашнему.", "Aprovecha el día; confía lo menos posible en el mañana."],
  ["ma", "n", "The soul becomes dyed with the color of its thoughts.", "Հոգին ներկվում է իր մտքերի գույնով։", "Душа окрашивается цветом своих мыслей.", "El alma se tiñe del color de sus pensamientos."],
  ["se", "h", "To be everywhere is to be nowhere.", "Ամենուր լինել նշանակում է ոչ մի տեղ չլինել։", "Кто везде, тот нигде.", "Quien está en todas partes no está en ninguna."],
  ["ps", "v", "All human misfortune comes from one thing: not knowing how to sit quietly in a room.", "Մարդու բոլոր դժբախտությունները մեկ բանից են. նա չի կարողանում հանգիստ նստել սենյակում։", "Все несчастья людей от одного: они не умеют спокойно сидеть в комнате.", "Toda la desdicha de los hombres viene de una sola cosa: no saber quedarse quietos en una habitación."],
  ["co", "r", "To know what you know, and to know what you do not know: that is knowledge.", "Իմանալ, թե ինչ գիտես, և իմանալ, թե ինչ չգիտես. սա է գիտելիքը։", "Знать, что знаешь, и знать, чего не знаешь, — это и есть знание.", "Saber lo que se sabe y saber lo que no se sabe: eso es el saber."],
  ["en", "o", "Do not ask that things happen as you wish; wish them to happen as they do, and your life will go well.", "Մի՛ պահանջիր, որ ամեն ինչ լինի քո ուզածով. ընդունիր այնպես, ինչպես լինում է, և հանգիստ կապրես։", "Не требуй, чтобы всё шло, как ты хочешь; желай, чтобы шло, как идёт, — и будешь жить спокойно.", "No pidas que las cosas sucedan como quieres; quiere que sucedan como suceden, y vivirás bien."],
  ["th", "t", "Our life is frittered away by detail. Simplify, simplify.", "Մեր կյանքը մանրուքների վրա է վատնվում։ Պարզեցրո՛ւ, պարզեցրո՛ւ։", "Наша жизнь растрачивается на мелочи. Упрощайте, упрощайте.", "Nuestra vida se desperdicia en detalles. Simplifica, simplifica."],
  ["ma", "r", "If it is not right, do not do it; if it is not true, do not say it.", "Եթե ճիշտ չէ, մի՛ արա. եթե ճշմարիտ չէ, մի՛ ասա։", "Если это неправильно — не делай, если неправда — не говори.", "Si no es correcto, no lo hagas; si no es verdad, no lo digas."],
  ["se", "l", "Spend time with those who will make a better man of you.", "Շփվիր նրանց հետ, ովքեր քեզ ավելի լավը կդարձնեն։", "Общайся с теми, кто сделает тебя лучше.", "Rodéate de quienes te hagan mejor."],
  ["em", "o", "Nothing can bring you peace but yourself.", "Ոչինչ քեզ խաղաղություն չի բերի, բացի ինքդ քեզնից։", "Ничто не принесёт тебе покоя, кроме тебя самого.", "Nada puede darte paz sino tú mismo."],
  ["co", "s", "If a man does not think of what is far off, he will find sorrow near at hand.", "Ով չի մտածում հեռվի մասին, մոտիկում վշտի կհանդիպի։", "Кто не думает о далёком, того ждут близкие огорчения.", "Quien no piensa en lo lejano encontrará pronto preocupaciones cercanas."],
  ["mo", "z", "The value of life lies not in its length, but in the use we make of it.", "Կյանքի արժեքը ոչ թե տևողության, այլ այն օգտագործելու մեջ է։", "Ценность жизни не в её длине, а в том, как ею пользуются.", "El valor de la vida no está en su duración, sino en su uso."],
  ["ye", "k", "Death not understood is death; death understood is immortality.", "Մահ ոչ իմացեալ՝ մահ է, մահ իմացեալ՝ անմահութիւն։", "Смерть неосознанная есть смерть, смерть осознанная — бессмертие.", "La muerte no comprendida es muerte; la muerte comprendida es inmortalidad."],
  ["vo", "j", "We must cultivate our garden.", "Պետք է մշակենք մեր այգին։", "Надо возделывать свой сад.", "Hay que cultivar nuestro jardín."],
  ["ma", "q", "What is not good for the hive is not good for the bee.", "Ինչ լավ չէ փեթակի համար, լավ չէ նաև մեղվի համար։", "Что не полезно улью, не полезно и пчеле.", "Lo que no es bueno para la colmena no es bueno para la abeja."],
  ["se", "z", "Begin at once to live, and count each day as a separate life.", "Անմիջապես սկսիր ապրել և ամեն օրը համարիր առանձին կյանք։", "Начни жить сейчас же и считай каждый день отдельной жизнью.", "Empieza a vivir ya y cuenta cada día como una vida aparte."],
  ["co", "t", "To go too far is as wrong as to fall short.", "Չափից անցնելը նույնքան սխալ է, որքան չհասնելը։", "Перейти меру — то же, что не дойти до неё.", "Pasarse es tan malo como quedarse corto."],
  ["ec", "p", "The first wealth is health.", "Առաջին հարստությունը առողջությունն է։", "Первое богатство — здоровье.", "La primera riqueza es la salud."],
  ["fw", "f", "When the well is dry, we know the worth of water.", "Երբ ջրհորը ցամաքում է, իմանում ենք ջրի արժեքը։", "Цену воде узнают, когда колодец высох.", "Cuando el pozo se seca, sabemos lo que vale el agua."],
  ["ba", "s", "Hope is a good breakfast, but it is a bad supper.", "Հույսը լավ նախաճաշ է, բայց վատ ընթրիք։", "Надежда — хороший завтрак, но плохой ужин.", "La esperanza es un buen desayuno, pero una mala cena."]
];
const TIP_MOVE = [
  ["fw", "j", "Little strokes fell great oaks.", "Փոքր հարվածները մեծ կաղնիներ են տապալում։", "Малые удары валят большие дубы.", "Pequeños golpes derriban grandes robles."],
  ["la", "g", "A journey of a thousand miles begins with a single step.", "Հազար մղոնանոց ճանապարհը սկսվում է մեկ քայլից։", "Путь в тысячу ли начинается с первого шага.", "Un viaje de mil millas comienza con un solo paso."],
  ["se", "u", "It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.", "Մենք չենք համարձակվում ոչ թե այն պատճառով, որ դժվար է. դժվար է, որովհետև չենք համարձակվում։", "Мы не решаемся не потому, что трудно; трудно потому, что мы не решаемся.", "No es que no nos atrevamos porque las cosas son difíciles; son difíciles porque no nos atrevemos."],
  ["jr", "j", "Great works are performed not by strength, but by perseverance.", "Մեծ գործերը կատարվում են ոչ թե ուժով, այլ համառությամբ։", "Великие дела совершаются не силой, а упорством.", "Las grandes obras no se hacen con fuerza, sino con perseverancia."],
  ["ed", "j", "No great thing is created suddenly, any more than a bunch of grapes or a fig.", "Ոչ մի մեծ բան հանկարծ չի ստեղծվում, ինչպես որ խաղողի ողկույզը կամ թուզը։", "Ничто великое не возникает вдруг, как и гроздь винограда или инжир.", "Nada grande se crea de repente, como tampoco un racimo de uvas o un higo."],
  ["vi", "u", "They can because they think they can.", "Նրանք կարող են, որովհետև հավատում են, որ կարող են։", "Они могут, потому что верят, что могут.", "Pueden porque creen que pueden."],
  ["ar", "y", "The things we have to learn before we can do them, we learn by doing them.", "Այն, ինչ պետք է սովորենք, որպեսզի անենք, սովորում ենք՝ անելով։", "Чему нужно научиться, чтобы делать, тому мы учимся, делая.", "Lo que hay que aprender para poder hacerlo, lo aprendemos haciéndolo."],
  ["pl", "g", "The beginning is the most important part of any work.", "Ամեն գործի ամենակարևոր մասը սկիզբն է։", "Начало — самая важная часть всякого дела.", "El comienzo es la parte más importante de cualquier obra."],
  ["fw", "i", "Sloth, like rust, consumes faster than labor wears.", "Ծուլությունը ժանգի պես ավելի արագ է մաշում, քան աշխատանքը։", "Лень, как ржавчина, разъедает быстрее, чем изнашивает труд.", "La pereza, como el óxido, gasta más que el trabajo."],
  ["se", "s", "If a man does not know to which port he is sailing, no wind is favorable.", "Եթե մարդը չգիտի, թե որ նավահանգիստ է գնում, ոչ մի քամի նպաստավոր չէ։", "Кто не знает, в какую гавань плывёт, тому нет попутного ветра.", "Para quien no sabe a qué puerto navega, ningún viento es favorable."],
  ["ma", "g", "When you rise unwillingly in the morning, think: I am rising to do the work of a human being.", "Երբ առավոտյան դժկամությամբ ես արթնանում, մտածիր. ելնում եմ մարդու գործն անելու։", "Когда утром не хочется вставать, подумай: я встаю для человеческого дела.", "Cuando por la mañana te cueste levantarte, piensa: me levanto para hacer el trabajo de un ser humano."],
  ["s2", "u", "Our doubts are traitors, and make us lose the good we oft might win, by fearing to attempt.", "Մեր կասկածները դավաճաններ են. վախենալով փորձել՝ կորցնում ենք այն լավը, որ կարող էինք շահել։", "Наши сомнения — предатели: из страха попробовать мы теряем то, что могли бы выиграть.", "Nuestras dudas son traidoras: por miedo a intentarlo perdemos lo bueno que podríamos ganar."],
  ["go", "k", "Knowing is not enough; we must apply. Willing is not enough; we must do.", "Իմանալը բավական չէ, պետք է կիրառել։ Ցանկանալը բավական չէ, պետք է անել։", "Недостаточно знать — надо применять. Недостаточно хотеть — надо делать.", "No basta saber, hay que aplicar; no basta querer, hay que hacer."],
  ["pa", "y", "In the field of observation, chance favors only the prepared mind.", "Դիտարկման ոլորտում պատահականությունը օգնում է միայն պատրաստված մտքին։", "В области наблюдений случай помогает только подготовленному уму.", "En el campo de la observación, el azar solo favorece a la mente preparada."],
  ["em", "s", "Nothing great was ever achieved without enthusiasm.", "Ոչ մի մեծ բան երբևէ չի արվել առանց ոգևորության։", "Ничто великое не достигалось без воодушевления.", "Nunca se logró nada grande sin entusiasmo."],
  ["co", "k", "When I walk with two others, they may serve me as teachers.", "Երբ երկու հոգու հետ քայլում եմ, նրանք կարող են ինձ ուսուցիչ լինել։", "Когда я иду с двумя другими, они могут быть мне учителями.", "Cuando camino con otros dos, pueden servirme de maestros."],
  ["fw", "p", "There are no gains without pains.", "Չկա ձեռքբերում առանց ջանքի։", "Без труда нет прибыли.", "No hay ganancia sin esfuerzo."],
  ["ov", "j", "Dripping water hollows out a stone.", "Կաթկթող ջուրը քարն էլ է ծակում։", "Капля камень точит.", "La gota de agua horada la piedra."],
  ["dg", "u", "If there is no struggle, there is no progress.", "Եթե չկա պայքար, չկա առաջընթաց։", "Где нет борьбы, там нет прогресса.", "Si no hay lucha, no hay progreso."],
  ["he", "g", "He who has begun has half done. Dare to be wise; begin!", "Ով սկսել է, կեսն արել է։ Համարձակվիր իմաստուն լինել, սկսի՛ր։", "Кто начал, тот половину сделал. Решись быть мудрым, начни!", "Quien ha empezado tiene hecha la mitad. Atrévete a ser sabio: ¡empieza!"],
  ["th", "s", "If you have built castles in the air, that is where they should be. Now put the foundations under them.", "Եթե օդային ամրոցներ ես կառուցել, դրանց տեղը հենց այնտեղ է։ Հիմա հիմքը դիր։", "Если вы построили воздушные замки, там им и место. Теперь подведите под них фундамент.", "Si has construido castillos en el aire, ahí es donde deben estar. Ahora ponles los cimientos."],
  ["la", "i", "Be as careful at the end as at the beginning, and you will not fail.", "Վերջում նույնքան ուշադիր եղիր, որքան սկզբում, և չես ձախողվի։", "Будь в конце так же осторожен, как в начале, — и не потерпишь неудачи.", "Sé tan cuidadoso al final como al principio y no fracasarás."],
  ["ma", "g", "Do not act as if you were going to live ten thousand years.", "Մի՛ ապրիր այնպես, կարծես տասը հազար տարի ունես։", "Не живи так, будто у тебя впереди десять тысяч лет.", "No actúes como si fueras a vivir diez mil años."],
  ["lf", "j", "Patience and time do more than strength or rage.", "Համբերությունն ու ժամանակն ավելին են անում, քան ուժն ու զայրույթը։", "Терпение и время дают больше, чем сила и ярость.", "La paciencia y el tiempo pueden más que la fuerza y la rabia."],
  ["bc", "u", "A wise man will make more opportunities than he finds.", "Իմաստուն մարդն ավելի շատ հնարավորություն է ստեղծում, քան գտնում։", "Мудрый человек создаёт больше возможностей, чем находит.", "El sabio crea más oportunidades de las que encuentra."],
  ["ed", "s", "First say to yourself what you would be; then do what you have to do.", "Նախ ասա քեզ, թե ով ես ուզում լինել, հետո արա այն, ինչ պետք է։", "Сначала скажи себе, кем хочешь быть, а затем делай, что нужно.", "Primero dite a ti mismo qué quieres ser; después haz lo que tengas que hacer."],
  ["se", "g", "While we are postponing, life speeds by.", "Մինչ հետաձգում ենք, կյանքն անցնում է։", "Пока мы откладываем жизнь, она проходит.", "Mientras aplazamos, la vida pasa."],
  ["fw", "i", "Drive your business; let not your business drive you.", "Դո՛ւ վարիր գործդ, թող գործը քեզ չվարի։", "Управляй своим делом, а не давай делу управлять тобой.", "Dirige tu negocio; que él no te dirija a ti."],
  ["de", "h", "It is not enough to have a good mind; the main thing is to use it well.", "Լավ միտք ունենալը բավական չէ. գլխավորը այն լավ օգտագործելն է։", "Мало иметь хороший ум, главное — хорошо его применять.", "No basta tener buen entendimiento; lo principal es usarlo bien."],
  ["to", "j", "There is nothing stronger than those two old soldiers: patience and time.", "Չկա ավելի ուժեղ բան, քան այդ երկու մարտիկը՝ համբերությունն ու ժամանակը։", "Нет сильнее тех двух воинов: терпение и время.", "No hay nada más fuerte que esos dos guerreros: la paciencia y el tiempo."],
  ["ro", "x", "It is hard to fail, but it is worse never to have tried to succeed.", "Ձախողվելը դժվար է, բայց ավելի վատ է երբեք հաջողության չձգտելը։", "Тяжело терпеть неудачу, но хуже — никогда не пытаться добиться успеха.", "Es duro fracasar, pero es peor no haber intentado nunca triunfar."],
  ["ma", "o", "An obstacle on the road helps us on this road.", "Ճանապարհի խոչընդոտը օգնում է մեզ այդ ճանապարհին։", "Препятствие на пути помогает нам на этом пути.", "El obstáculo en el camino nos ayuda en ese camino."],
  ["se", "k", "As long as you live, keep learning how to live.", "Քանի դեռ ապրում ես, շարունակիր սովորել ապրել։", "Пока живёшь, учись жить.", "Mientras vivas, sigue aprendiendo a vivir."],
  ["ne", "k", "If I have seen further, it is by standing on the shoulders of giants.", "Եթե ավելի հեռուն եմ տեսել, ապա միայն հսկաների ուսերին կանգնելով։", "Если я видел дальше, то потому, что стоял на плечах гигантов.", "Si he visto más lejos, es porque estaba sobre hombros de gigantes."],
  ["s5", "g", "All things are ready, if our minds be so.", "Ամեն ինչ պատրաստ է, եթե մեր միտքն է պատրաստ։", "Всё готово, если готов наш дух.", "Todo está listo si lo está nuestro ánimo."],
  ["fp", "i", "Well done is better than well said.", "Լավ արածն ավելի լավ է, քան լավ ասածը։", "Хорошо сделанное лучше хорошо сказанного.", "Más vale bien hecho que bien dicho."],
  ["co", "i", "Desire to have things done quickly prevents their being done thoroughly.", "Արագ անելու ցանկությունը խանգարում է լավ անել։", "Желание сделать быстро мешает сделать хорошо.", "Querer hacer las cosas deprisa impide hacerlas bien."]
];
// money, life and motivation spread evenly through the list
const TIPS = [TIP_MONEY, TIP_LIFE, TIP_MOVE].flatMap((l, k) => l.map((x, i) => ({ x, p: (i + k / 3) / l.length }))).sort((a, b) => a.p - b.p).map(o => o.x);

const TIP_KEY = "pocket.tip";
const TIP_LANGS = ["en", "hy", "ru", "es"];
function tipOf(day) {
  const p = parseD(day), n = Math.round((Date.UTC(p.getFullYear(), p.getMonth(), p.getDate()) - Date.UTC(2026, 11, 28)) / 864e5);
  const x = TIPS[((n % TIPS.length) + TIPS.length) % TIPS.length], l = Math.max(0, TIP_LANGS.indexOf(D.settings.lang)), src = TIP_SRC[x[0]][l].split("|");
  return { text: x[2 + l], who: src[0], where: src[1], todo: TIP_TRY[x[1]][l] };
}
const tipRead = () => { try { return localStorage.getItem(TIP_KEY) === today(); } catch (e) { return false; } };
function tipCard() {
  if (tipRead()) return "";
  return `<button class="tipcard" data-a="tipOpen"><span class="ico">${svg("bulb", 1.9)}</span><span class="grow"><b>${esc(t("tip_title"))}</b><span>${esc(t("tip_tap"))}</span></span>${svg("chev", 2.4)}</button>`;
}
let TIP_DAY = null;
function tipHide() { const v = $("#tip"); if (v) v.remove(); TIP_DAY = null; }
Object.assign(A, {
  tipOpen: () => {
    tipHide(); TIP_DAY = today(); const q = tipOf(TIP_DAY), v = document.createElement("div");
    v.id = "tip"; v.className = "tipview"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", t("tip_title"));
    v.innerHTML = `<div class="tipin"><div class="tiptop"><b>${esc(t("tip_title"))}</b><button data-a="tipClose" aria-label="${esc(t("close"))}">${svg("x", 2.2)}</button></div>
      <div class="tipmid"><p class="${q.text.length > 105 ? "xl" : q.text.length > 70 ? "l" : ""}">${esc(q.text)}</p><div><b>${esc(q.who)}</b><span>${esc(q.where)}</span></div></div>
      <div class="tiptry"><b>${esc(t("tip_try"))}</b>${esc(q.todo)}</div><button class="tipok" data-a="tipClose">${esc(t("tip_ok"))}</button></div>`;
    document.body.appendChild(v); v.querySelector(".tipok").focus({ preventScroll: true });
  },
  tipClose: () => { try { localStorage.setItem(TIP_KEY, TIP_DAY || today()); } catch (e) { } tipHide(); render(); }
});
IC.x = "M6 6l12 12M18 6L6 18";
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#tip")) A.tipClose(); });
