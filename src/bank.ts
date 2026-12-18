import { extraQuestions } from "./extra"
import type { QuizCategoryId } from "./extra/shape"
import type { Question } from "./types"

export type { QuizCategoryId }

type Mcq = { prompt: string; choices: string[]; answer: number }

const multipleChoice: Mcq[] = [
  {
    prompt: "Манай нарны аймгийн аль гараг хамгийн богино өдөртэй вэ?",
    choices: ["Дэлхий", "Ангараг", "Бархасбадь", "Сугар"],
    answer: 2,
  },
  {
    prompt: "Анхны iPhone утас хэдэн онд худалдаанд гарсан бэ?",
    choices: ["2005", "2007", "2008", "2010"],
    answer: 1,
  },
  {
    prompt: "Үелэх системд Au тэмдэглэгээтэй ямар химийн элемент байдаг вэ?",
    choices: ["Мөнгө", "Аргон", "Алт", "Хөнгөн цагаан"],
    answer: 2,
  },
  {
    prompt: "Дэлхийн хамгийн урт эргийн шугамтай улс аль нь вэ?",
    choices: ["Австрали", "Орос", "Индонез", "Канад"],
    answer: 3,
  },
  {
    prompt: "1903 онд 'Газрын эзний тоглоом' (The Landlord's Game) нэртэйгээр анх гарсан хөлөгт тоглоом аль нь вэ?",
    choices: ["Risk", "Монополь", "Clue", "Scrabble"],
    answer: 1,
  },
  {
    prompt: "Нарны хэт ягаан туяаны (UVB) нөлөөгөөр хүний арьсанд ямар аминдэм нийлэгждэг вэ?",
    choices: ["А аминдэм", "B12 аминдэм", "C аминдэм", "D аминдэм"],
    answer: 3,
  },
  {
    prompt: "Вэб хаяг дахь HTTP гэдэг нь юуны товчлол вэ?",
    choices: [
      "HyperText Transfer Protocol",
      "High-Throughput Transmission Path",
      "Host Terminal Transfer Process",
      "Hyperlink Text Transport Program",
    ],
    answer: 0,
  },
  {
    prompt: "Фагот (bassoon) нь хөгжмийн зэмсгийн аль төрөлд хамаарах вэ?",
    choices: ["Гуулин үлээвэр", "Цохивор", "Модон үлээвэр", "Чавхдаст"],
    answer: 2,
  },
  {
    prompt: "Азийн өмнөд хэсэгт, Африк болон Австралийн хооронд орших далай аль нь вэ?",
    choices: ["Атлантын далай", "Энэтхэгийн далай", "Номхон далай", "Өмнөд далай"],
    answer: 1,
  },
  {
    prompt: "Нэг стандарт байт (byte) нь хэдэн битээс бүрддэг вэ?",
    choices: ["4", "8", "16", "32"],
    answer: 1,
  },
  {
    prompt: "Дэлхийн агаар мандлын ойролцоогоор 78%-ийг ямар хий эзэлдэг вэ?",
    choices: ["Хүчилтөрөгч", "Аргон", "Нүүрсхүчлийн хий", "Азот"],
    answer: 3,
  },
  {
    prompt: "1889 онд 'Одтой шөнө' (The Starry Night) зургийг хэн зурсан бэ?",
    choices: ["Клод Моне", "Винсент ван Гог", "Пабло Пикассо", "Поль Сезанн"],
    answer: 1,
  },
  {
    prompt: "Канад улсын нийслэл аль хот вэ?",
    choices: ["Торонто", "Ванкувер", "Оттава", "Монреаль"],
    answer: 2,
  },
  {
    prompt: "Гвидо ван Россум (Guido van Rossum) ямар програмчлалын хэлийг бүтээсэн бэ?",
    choices: ["Ruby", "Python", "Rust", "Kotlin"],
    answer: 1,
  },
  {
    prompt: "Моосын шаталбараар байгаль дээрх хамгийн хатуу эрдэс юу вэ?",
    choices: ["Кварц", "Топаз", "Корунд", "Алмаз"],
    answer: 3,
  },
  {
    prompt: "2019 оны киноны төрөлд Оскарын 'Шилдэг кино' шагналыг аль бүтээл хүртсэн бэ?",
    choices: ["1917", "Жокер", "Шимэгч (Parasite)", "Холливудад нэгэн удаа"],
    answer: 2,
  },
  {
    prompt: "Эукариот эсийн ихэнх АТФ (ATP) энергийг үйлдвэрлэдэг 'эрчим хүчний станц' эрхтэнцэр аль нь вэ?",
    choices: ["Рибосом", "Гольджийн аппарат", "Митохондри", "Лизосом"],
    answer: 2,
  },
  {
    prompt: "Дэлхийн хамгийн том халуун цөл аль нь вэ?",
    choices: ["Говь", "Калахари", "Сахар", "Мохаве"],
    answer: 2,
  },
  {
    prompt: "Компьютерын шинжлэх ухаанд SQL гэдэг нь юуны товчлол вэ?",
    choices: [
      "Structured Query Language",
      "Sequential Queue Logic",
      "System Query Layer",
      "Standard Question Language",
    ],
    answer: 0,
  },
  {
    prompt: "Стандарт концертын загвар дээрээ 88 даруултай хөгжмийн зэмсэг аль нь вэ?",
    choices: ["Клавесин", "Баян хуур", "Төгөлдөр хуур", "Челеста"],
    answer: 2,
  },
  {
    prompt: "Манай нарны аймгийн аль гараг хамгийн олон батлагдсан дагуултай вэ?",
    choices: ["Санчир", "Тэнгэрийн ван", "Далай ван", "Ангараг"],
    answer: 0,
  },
  {
    prompt: "2024 оны Зуны Олимпын наадмыг аль улс зохион байгуулсан бэ?",
    choices: ["Япон", "Франц", "Америкийн Нэгдсэн Улс", "Бразил"],
    answer: 1,
  },
  {
    prompt: "Калийн химийн тэмдэг юу вэ?",
    choices: ["P", "Po", "K", "Pt"],
    answer: 2,
  },
  {
    prompt: "HTTPS-ээр дамжуулан TLS шифрлэлт ашиглан вэб урсгалыг хамгаалдаг протокол аль нь вэ?",
    choices: ["FTP", "HTTPS", "Telnet", "SNMP"],
    answer: 1,
  },
  {
    prompt: "'1984' романыг аль зохиолч бичсэн бэ?",
    choices: ["Олдос Хаксли", "Жорж Оруэлл", "Рэй Брэдбери", "Герберт Уэллс"],
    answer: 1,
  },
  {
    prompt: "Япон улсын нийслэл аль хот вэ?",
    choices: ["Киото", "Осака", "Токио", "Саппоро"],
    answer: 2,
  },
  {
    prompt: "Наранд хамгийн ойр оршдог гараг аль нь вэ?",
    choices: ["Сугар", "Буд", "Ангараг", "Дэлхий"],
    answer: 1,
  },
  {
    prompt: "HTML гэдэг нь юуны товчлол вэ?",
    choices: [
      "HyperText Markup Language",
      "High-Level Text Modeling Language",
      "Hyperlink and Text Management Logic",
      "Home Tool Markup Language",
    ],
    answer: 0,
  },
  {
    prompt: "Тасалгааны температурт шингэн төлөвт байдаг металл аль нь вэ?",
    choices: ["Галли", "Мөнгөн ус", "Висмут", "Натри"],
    answer: 1,
  },
  {
    prompt: "Дэлхийн хамгийн том далай аль нь вэ?",
    choices: ["Атлантын далай", "Энэтхэгийн далай", "Номхон далай", "Хойд мөсөн далай"],
    answer: 2,
  },
  {
    prompt: "Акрополь аль хотод байрладаг вэ?",
    choices: ["Ром", "Афин", "Истанбул", "Каир"],
    answer: 1,
  },
  {
    prompt: "Хоолны давсны химийн томьёо юу вэ?",
    choices: ["KCl", "NaCl", "CaCO3", "NaOH"],
    answer: 1,
  },
  {
    prompt: "Сүүлд орсон нь эхэлж гарах (LIFO) зарчмаар ажилладаг өгөгдлийн бүтэц аль нь вэ?",
    choices: ["Дараалал (Queue)", "Стек (Stack)", "Хэш хүснэгт (Hash map)", "Холбоост жагсаалт (Linked list)"],
    answer: 1,
  },
  {
    prompt: "'Гамлет' жүжгийг хэн бичсэн бэ?",
    choices: ["Кристофер Марлоу", "Уильям Шекспир", "Бен Жонсон", "Оскар Уайльд"],
    answer: 1,
  },
  {
    prompt: "Хамгийн олон улстай тив аль нь вэ?",
    choices: ["Ази", "Европ", "Африк", "Өмнөд Америк"],
    answer: 2,
  },
  {
    prompt: "Цахилгаан эсэргүүцлийн СИ системийн нэгж юу вэ?",
    choices: ["Вольт", "Ампер", "Ом", "Ватт"],
    answer: 2,
  },
  {
    prompt: "TypeScript програмчлалын хэлийг аль компани бүтээсэн бэ?",
    choices: ["Google", "Meta", "Microsoft", "Apple"],
    answer: 2,
  },
  {
    prompt: "Зургаан өнцөгт хэдэн талтай вэ?",
    choices: ["5", "6", "7", "8"],
    answer: 1,
  },
  {
    prompt: "Лондон хотын төвөөр ямар мөрөн урсдаг вэ?",
    choices: ["Сена", "Темза", "Дунай", "Рейн"],
    answer: 1,
  },
  {
    prompt: "Компьютерын шинжлэх ухаанд CPU гэдэг нь юуны товчлол вэ?",
    choices: [
      "Central Processing Unit",
      "Core Program Utility",
      "Central Peripheral Unit",
      "Computer Power Unit",
    ],
    answer: 0,
  },
  {
    prompt: "ABO/Rh-сөрөг яаралтай тусламжийн үед улаан эсийн түгээмэл донор гэгддэг цусны бүлэг аль нь вэ?",
    choices: ["AB эерэг (IV+)", "O сөрөг (I-)", "A эерэг (II+)", "B сөрөг (III-)"],
    answer: 1,
  },
  {
    prompt: "Хүн төрөлхтөн хэдэн онд анх Саран дээр буусан бэ?",
    choices: ["1965", "1967", "1969", "1971"],
    answer: 2,
  },
  {
    prompt: "Австрали улсын нийслэл аль хот вэ?",
    choices: ["Сидней", "Мельбурн", "Канберра", "Перт"],
    answer: 2,
  },
  {
    prompt: "Дундаж тохиолдолд O(n log n) хугацааны нарийвчлалтай эрэмбэлэх алгоритм аль нь вэ?",
    choices: ["Хөөсөн эрэмбэлэлт (Bubble sort)", "Сонгон эрэмбэлэлт (Selection sort)", "Нийлүүлэн эрэмбэлэлт (Merge sort)", "Оруулан эрэмбэлэлт (Insertion sort)"],
    answer: 2,
  },
  {
    prompt: "Тод харагдах цагирган системээрээ алдартай гараг аль нь вэ?",
    choices: ["Бархасбадь", "Санчир", "Тэнгэрийн ван", "Далай ван"],
    answer: 1,
  },
  {
    prompt: "'Дөрвөн улирал' хийлийн концертыг хэн зохиосон бэ?",
    choices: ["Иоханн Себастьян Бах", "Антонио Вивальди", "Вольфганг Амадей Моцарт", "Людвиг ван Бетховен"],
    answer: 1,
  },
  {
    prompt: "Хамгийн бага анхны тоо хэд вэ?",
    choices: ["0", "1", "2", "3"],
    answer: 2,
  },
  {
    prompt: "Мачу-Пикчу аль улсад байдаг вэ?",
    choices: ["Чили", "Боливи", "Перу", "Колумб"],
    answer: 2,
  },
  {
    prompt: "DNS нь хүнд уншигдахуйц домэйн нэрийг юу руу хөрвүүлдэг вэ?",
    choices: ["MAC хаяг", "IP хаяг", "SSL сертификат", "HTTP толгой"],
    answer: 1,
  },
  {
    prompt: "Атомын дугаар нь 1 байдаг химийн элемент аль нь вэ?",
    choices: ["Гели", "Устөрөгч", "Лити", "Нүүрстөрөгч"],
    answer: 1,
  },
  {
    prompt: "'Намайг Ишмаэл гэж дууд' гэсэн мөрөөр эхэлдэг роман аль нь вэ?",
    choices: ["Өвгөн тэнгис хоёр", "Моби Дик", "Эрдэнэсийн арал", "Харанхуйн зүрх"],
    answer: 1,
  },
  {
    prompt: "Бразил улсын нийслэл аль хот вэ?",
    choices: ["Рио-де-Жанейро", "Сан-Паулу", "Бразилиа", "Сальвадор"],
    answer: 2,
  },
  {
    prompt: "Аль HTTP төлөвийн код 'Олдсонгүй' (Not Found) гэсэн утгыг илэрхийлдэг вэ?",
    choices: ["200", "301", "404", "500"],
    answer: 2,
  },
  {
    prompt: "Насанд хүрсэн хүний биед ихэвчлэн хэдэн яс байдаг вэ?",
    choices: ["186", "206", "226", "246"],
    answer: 1,
  },
  {
    prompt: "Аргентин улсад үндсэндээ ямар хэлээр ярьдаг вэ?",
    choices: ["Португал", "Испани", "Итали", "Франц"],
    answer: 1,
  },
  {
    prompt: "Компьютерт RAM гэдэг нь юуны товчлол вэ?",
    choices: [
      "Read Access Memory",
      "Random Access Memory",
      "Rapid Array Module",
      "Runtime Allocation Memory",
    ],
    answer: 1,
  },
  {
    prompt: "Европ болон Африк тивийг хамгийн нарийн хэсгээр нь тусгаарладаг хоолой аль нь вэ?",
    choices: ["Берингийн хоолой", "Гибралтарын хоолой", "Ормузын хоолой", "Босфорын хоолой"],
    answer: 1,
  },
  {
    prompt: "1928 онд пенициллинийг хэн нээсэн бэ?",
    choices: ["Луи Пастер", "Александр Флеминг", "Роберт Кох", "Эдвард Женнер"],
    answer: 1,
  },
  {
    prompt: "2-ын 10 зэрэг хэдтэй тэнцүү вэ?",
    choices: ["512", "1024", "2048", "256"],
    answer: 1,
  },
  {
    prompt: "Европ болон Ази тивийг тусгаарладаг нуруу аль нь вэ?",
    choices: ["Альпийн нуруу", "Карпатын нуруу", "Уралын нуруу", "Кавказын нуруу"],
    answer: 2,
  },
  {
    prompt: "Линус Торвальдс 2005 онд ямар хувилбар хянах системийг бүтээсэн бэ?",
    choices: ["Subversion", "Mercurial", "Git", "Perforce"],
    answer: 2,
  },
  {
    prompt: "Өмнөд Солонгосын нийслэл аль хот вэ?",
    choices: ["Пусан", "Инчон", "Сөүл", "Тэгү"],
    answer: 2,
  },
  {
    prompt: "Ургамлын эсийн аль хэсэг фотосинтез явуулдаг вэ?",
    choices: ["Вакуоль", "Хлоропласт", "Эсийн хана", "Бөөмхөн"],
    answer: 1,
  },
  {
    prompt: "Шатарт зөвхөн ташуу нүүдэг дүрс аль нь вэ?",
    choices: ["Тэрэг", "Морь", "Тэмээ", "Хүү"],
    answer: 2,
  },
  {
    prompt: "Програм хангамж хөгжүүлэлтэд API гэдэг нь юуны товчлол вэ?",
    choices: [
      "Application Programming Interface",
      "Automated Protocol Integration",
      "Application Process Index",
      "Access Permission Identifier",
    ],
    answer: 0,
  },
  {
    prompt: "Швейцар улсад ямар мөнгөн тэмдэгт ашигладаг вэ?",
    choices: ["Евро", "Швейцар франк", "Крон", "Марк"],
    answer: 1,
  },
  {
    prompt: "Сикстиний капеллын таазыг хэн зурсан бэ?",
    choices: ["Леонардо да Винчи", "Микеланжело", "Рафаэль", "Донателло"],
    answer: 1,
  },
  {
    prompt: "'Улаан гараг' гэгддэг гараг аль нь вэ?",
    choices: ["Сугар", "Ангараг", "Бархасбадь", "Буд"],
    answer: 1,
  },
  {
    prompt: "CSS нь вэб хуудасны юуг үндсэндээ удирддаг вэ?",
    choices: ["Өгөгдлийн сангийн асуулга", "Харагдах байдал ба зохион байгуулалт", "Серверийн чиглүүлэлт", "Санах ойн хуваарилалт"],
    answer: 1,
  },
  {
    prompt: "Дэлхий дээрх хамгийн давстай томоохон усан сан аль нь вэ?",
    choices: ["Улаан тэнгис", "Хар тэнгис", "Сөнөсөн тэнгис", "Каспийн тэнгис"],
    answer: 2,
  },
  {
    prompt: "Стандарт хийл хөгжим хэдэн чавхдастай вэ?",
    choices: ["4", "5", "6", "8"],
    answer: 0,
  },
  {
    prompt: "Төмрийн химийн тэмдэг юу вэ?",
    choices: ["Ir", "Fe", "In", "Fr"],
    answer: 1,
  },
  {
    prompt: "Касабланка хот аль улсад байдаг вэ?",
    choices: ["Алжир", "Тунис", "Марокко", "Египет"],
    answer: 2,
  },
  {
    prompt: "Имэйл серверүүдийн хооронд цахим шуудан илгээхэд ямар протокол ашигладаг вэ?",
    choices: ["SMTP", "FTP", "DHCP", "SSH"],
    answer: 0,
  },
  {
    prompt: "'Бахархал ба бардамнал' (Pride and Prejudice) зохиолыг хэн бичсэн бэ?",
    choices: ["Шарлотта Бронте", "Эмили Бронте", "Жейн Остин", "Мэри Шелли"],
    answer: 2,
  },
  {
    prompt: "Дэлхийн хамгийн том хөхтөн амьтан юу вэ?",
    choices: ["Африкийн бутны заан", "Хөх халим", "Финвал халим", "Цагаан хирс"],
    answer: 1,
  },
  {
    prompt: "Дунай мөрний эрэг дээр оршдог нийслэл хот аль нь вэ?",
    choices: ["Мадрид", "Вена", "Лиссабон", "Дублин"],
    answer: 1,
  },
  {
    prompt: "Хоёртын тооллын системд 1010 нь аравтын тооллын аль тоог илэрхийлэх вэ?",
    choices: ["8", "10", "12", "14"],
    answer: 1,
  },
  {
    prompt: "Дэлхийн царцдасын яг доор ямар давхарга оршдог вэ?",
    choices: ["Гадаад цөм", "Дотоод цөм", "Манти", "Астеносфер"],
    answer: 2,
  },
  {
    prompt: "1995 онд 'Тоглоомын түүх' (Toy Story) киног аль кино студи гаргасан бэ?",
    choices: ["DreamWorks Animation", "Pixar Animation Studios", "Illumination", "Blue Sky Studios"],
    answer: 1,
  },
  {
    prompt: "Египет улсын нийслэл аль хот вэ?",
    choices: ["Александрия", "Гиза", "Каир", "Луксор"],
    answer: 2,
  },
  {
    prompt: "Түлхүүр-утга хос болон угалзан хаалт ашигладаг өгөгдлийн формат аль нь вэ?",
    choices: ["XML", "YAML", "JSON", "CSV"],
    answer: 2,
  },
  {
    prompt: "Ургамал фотосинтез явуулахын тулд агаар мандлаас ямар хийг шингээдэг вэ?",
    choices: ["Хүчилтөрөгч", "Азот", "Нүүрсхүчлийн хий", "Устөрөгч"],
    answer: 2,
  },
  {
    prompt: "Дэвисийн цомын (Davis Cup) тэмцээн спортын аль төрлөөр явагддаг вэ?",
    choices: ["Гольф", "Теннис", "Сэлүүрт завь", "Бадминтон"],
    answer: 1,
  },
  {
    prompt: "Натрийн химийн тэмдэг юу вэ?",
    choices: ["So", "Sd", "Na", "S"],
    answer: 2,
  },
  {
    prompt: "Галапагосын арлууд аль улсад харьяалагддаг вэ?",
    choices: ["Эквадор", "Коста-Рика", "Панам", "Чили"],
    answer: 0,
  },
  {
    prompt: "Android үйлдлийн системийг анх аль компани хөгжүүлсэн бэ?",
    choices: ["Android Inc.", "Nokia", "BlackBerry", "Motorola"],
    answer: 0,
  },
  {
    prompt: "Гурвалжны дотоод өнцгүүдийн нийлбэр хэдэн градус байдаг вэ?",
    choices: ["90", "180", "270", "360"],
    answer: 1,
  },
  {
    prompt: "'Сарны сонат'-ыг хэн зохиосон бэ?",
    choices: ["Франц Шуберт", "Людвиг ван Бетховен", "Фредерик Шопен", "Иоханнес Брамс"],
    answer: 1,
  },
  {
    prompt: "Хойд Хятад болон Өмнөд Монголын нутгийг дамнан оршдог цөл аль нь вэ?",
    choices: ["Атакама", "Говь", "Тар", "Намиб"],
    answer: 1,
  },
  {
    prompt: "URL гэдэг нь юуны товчлол вэ?",
    choices: [
      "Uniform Resource Locator",
      "Universal Routing Link",
      "Unified Reference Label",
      "User Resource Listing",
    ],
    answer: 0,
  },
  {
    prompt: "Хүний биеийн аль эрхтэн инсулин ялгаруулдаг вэ?",
    choices: ["Элэг", "Нойр булчирхай", "Дэлүү", "Цөсний хүүдий"],
    answer: 1,
  },
  {
    prompt: "Хамгийн олон албан ёсны хэлтэй улс аль нь вэ?",
    choices: ["Швейцар", "Өмнөд Африк", "Канад", "Бельги"],
    answer: 1,
  },
  {
    prompt: "Төөрдөг байшин дотор үрэл идэж буй шар дүр гардаг сонгодог аркад тоглоом аль нь вэ?",
    choices: ["Frogger", "Pac-Man", "Galaga", "Donkey Kong"],
    answer: 1,
  },
  {
    prompt: "Стандарт атмосферийн даралтад цэвэр ус хэдэн градус Цельст хөлддөг вэ?",
    choices: ["-10°C", "0°C", "4°C", "32°C"],
    answer: 1,
  },
  {
    prompt: "Иберийн хойг дээр оршдог нийслэл хот аль нь вэ?",
    choices: ["Ром", "Мадрид", "Афин", "Берн"],
    answer: 1,
  },
  {
    prompt: "C-тэй төстэй програмчлалын хэлнүүдэд нөхцөлийг шалгахаасаа өмнө их биеэ дор хаяж нэг удаа ажиллуулдаг давталт аль нь вэ?",
    choices: ["for давталт", "while давталт", "do-while давталт", "foreach давталт"],
    answer: 2,
  },
  {
    prompt: "Үелэх системд O тэмдэглэгээгээр ямар элементийг илэрхийлдэг вэ?",
    choices: ["Осми", "Хүчилтөрөгч", "Оганесон", "Оксид"],
    answer: 1,
  },
  {
    prompt: "Шерлок Холмсын мөрдөгчтэй зохиолуудыг аль зохиолч бүтээсэн бэ?",
    choices: ["Агата Кристи", "Артур Конан Дойл", "Эдгар Аллан По", "Г.К. Честертон"],
    answer: 1,
  },
  {
    prompt: "Америкийн Нэгдсэн Улсын зүүн эрэгтэй хиллэдэг далай аль нь вэ?",
    choices: ["Номхон далай", "Атлантын далай", "Энэтхэгийн далай", "Хойд мөсөн далай"],
    answer: 1,
  },
];

const originalCategories: QuizCategoryId[] = [
  "science", "technology", "science", "geography", "culture",
  "science", "technology", "arts", "geography", "technology",
  "science", "arts", "geography", "technology", "science",
  "culture", "science", "geography", "technology", "arts",
  "science", "culture", "science", "technology", "arts",
  "geography", "science", "technology", "science", "geography",
  "arts", "science", "technology", "arts", "geography",
  "science", "technology", "math", "geography", "technology",
  "science", "science", "geography", "technology", "science",
  "arts", "math", "geography", "technology", "science",
  "arts", "geography", "technology", "science", "geography",
  "technology", "geography", "science", "math", "geography",
  "technology", "geography", "science", "culture", "technology",
  "geography", "arts", "science", "technology", "geography",
  "arts", "science", "geography", "technology", "arts",
  "science", "geography", "math", "science", "culture",
  "geography", "technology", "science", "culture", "science",
  "geography", "technology", "math", "arts", "geography",
  "technology", "science", "geography", "culture", "science",
  "geography", "technology", "science", "arts", "geography",
]

const tagged = [
  ...multipleChoice.map((row, index) => {
    const category = originalCategories[index]
    if (!category) throw new Error(`Missing category for question ${index + 1}`)
    return { ...row, category }
  }),
  ...extraQuestions,
]

export const fridayQuestions: Question[] = tagged.map(
  (row, index): Question => ({
    id: `q${index + 1}`,
    type: "mcq",
    prompt: row.prompt,
    choices: row.choices,
    answer: row.answer,
    seconds: 30,
  }),
)

export const categoryMeta: { id: QuizCategoryId; title: string; blurb: string }[] = [
  { id: "science", title: "Science", blurb: "100 questions on space, chemistry, biology, and the body." },
  { id: "geography", title: "Geography", blurb: "100 questions on countries, capitals, oceans, and landmarks." },
  { id: "technology", title: "Technology", blurb: "100 questions on computers, the web, and software." },
  { id: "arts", title: "Arts", blurb: "100 questions on books, music, painting, and architecture." },
  { id: "math", title: "Math", blurb: "100 questions on numbers, shapes, and a little binary." },
  { id: "culture", title: "Culture", blurb: "100 questions on film, sport, food, and games." },
]

export function questionsIn(category: QuizCategoryId): Question[] {
  return fridayQuestions.filter((_, index) => tagged[index].category === category)
}
