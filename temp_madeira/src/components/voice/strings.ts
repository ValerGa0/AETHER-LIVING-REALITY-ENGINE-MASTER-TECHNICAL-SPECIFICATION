import { tri, type Tri } from "@/lib/ai/phrases";
import type { VoiceCommand } from "@/lib/voice/commands";
import type { EarProblem } from "./ear";

export type Phase = "off" | "starting" | "listening" | "hearing" | "recognizing" | "researching" | "thinking" | "speaking";

export const STATUS: Record<Phase | "muted", Tri> = {
  off: tri("Поговорить с Мадейрой", "Falar com a Madeira", "Talk to Madeira"),
  starting: tri("Включаю слух и голос", "A ligar a voz e o ouvido", "Waking up voice and hearing"),
  listening: tri("Слушаю", "Estou a ouvir", "Listening"),
  hearing: tri("Слышу", "Ouço", "I hear you"),
  recognizing: tri("Разбираю слова", "A perceber as palavras", "Making out the words"),
  researching: tri("Исследую данные", "A investigar os dados", "Looking into the data"),
  thinking: tri("Думаю", "A pensar", "Thinking"),
  speaking: tri("Говорю", "A falar", "Speaking"),
  muted: tri("Микрофон выключен", "Microfone desligado", "Microphone off"),
};

/** Что именно делает система, пока ищет ответ. */
export const STEPS: Record<string, Tri> = {
  place: tri("Нахожу место", "A localizar o lugar", "Finding the place"),
  live: tri("Собираю живые данные", "A recolher dados ao vivo", "Collecting live data"),
  findings: tri("Сопоставляю станции", "A comparar as estações", "Comparing the stations"),
  stats: tri("Считаю рельеф", "A calcular o relevo", "Measuring the terrain"),
  wiki: tri("Читаю энциклопедию", "A consultar a enciclopédia", "Reading the encyclopedia"),
  plan: tri("Обращаюсь к базе", "A consultar a base de dados", "Querying the database"),
  model: tri("Осмысляю факты", "A pensar nos factos", "Thinking through the facts"),
  wait: tri("Жду, пока освободится модель", "À espera do modelo", "Waiting for the model"),
  check: tri("Сверяю числа", "A confirmar os números", "Checking the numbers"),
  explore: tri("Исследую территорию", "A investigar o território", "Investigating the territory"),
  sim: tri("Считаю сценарий", "A calcular o cenário", "Computing the scenario"),
};

export const SAY = {
  first: tri("Я Мадейра. Спросите о любом месте. Меня можно перебивать.", "Sou a Madeira. Pergunte sobre qualquer lugar. Pode interromper-me.", "I am Madeira. Ask about any place. You can interrupt me."),
  again: tri("Слушаю.", "Estou a ouvir.", "I'm listening."),
  bye: tri("До встречи.", "Até à próxima.", "Goodbye."),
  muted: tri("Микрофон выключен.", "Microfone desligado.", "The microphone is off."),
  look: tri("Секунду, смотрю измерения.", "Um momento, estou a ver as medições.", "One moment, I'm checking the readings."),
  think: tri("Дайте подумать.", "Deixe-me pensar.", "Let me think."),
  lang: tri("Говорю по-русски.", "Passo a falar português.", "I'll speak English."),
  nothing: tri("Повторять пока нечего.", "Ainda não há nada para repetir.", "There is nothing to repeat yet."),
  offline: tri("Связь с сервером прервалась. Спросите ещё раз.", "Perdi a ligação ao servidor. Pergunte de novo.", "I lost the connection to the server. Please ask again."),
  failed: tri("Не получилось, слой не загрузился.", "Não consegui, a camada não carregou.", "That didn't work, the layer failed to load."),
};

const LAYER: Record<string, Tri> = {
  levadas: tri("левады", "as levadas", "the levadas"), roads: tri("дороги", "as estradas", "the roads"), streams: tri("ручьи", "as ribeiras", "the streams"), weather: tri("метеостанции", "as estações", "the weather stations"),
  flights: tri("самолёты", "os aviões", "the aircraft"), quakes: tri("землетрясения", "os sismos", "the earthquakes"), buildings: tri("здания", "os edifícios", "the buildings"), admin: tri("границы приходов", "os limites das freguesias", "the parish borders"),
  labels: tri("названия", "os nomes", "the labels"), protected: tri("охраняемые зоны", "as áreas protegidas", "the protected areas"), landcover: tri("землепользование", "o uso do solo", "land use"),
};
/** Подтверждение команды вслух. */
export function confirmation(c: VoiceCommand): Tri {
  if (c.do === "layer") {
    const n = LAYER[c.id];
    return c.on ? tri(`Показываю ${n.ru}.`, `Aqui estão ${n.pt}.`, `Showing ${n.en}.`) : tri(`Убираю ${n.ru}.`, `Escondo ${n.pt}.`, `Hiding ${n.en}.`);
  }
  if (c.do === "base")
    return c.id === "relief"
      ? tri("Показываю рельеф и дно океана.", "Aqui está o relevo e o fundo do mar.", "Here is the relief and the ocean floor.")
      : c.id === "viirs"
        ? tri("Вот вчерашний снимок из космоса.", "Aqui está a imagem de ontem, vista do espaço.", "Here is yesterday's view from space.")
        : tri("Возвращаю детальные снимки.", "Volto às imagens detalhadas.", "Back to the detailed imagery.");
  if (c.do === "light") return { morning: tri("Вот утренний свет.", "Aqui está a luz da manhã.", "Here is the morning light."), day: tri("Вот дневной свет.", "Aqui está a luz do dia.", "Here is daylight."), evening: tri("Вот вечерний свет.", "Aqui está a luz do entardecer.", "Here is the evening light."), now: tri("Солнце стоит так, как сейчас.", "O sol está como agora.", "The sun is where it is right now.") }[c.id];
  if (c.do === "home") return tri("Вот весь архипелаг.", "Aqui está todo o arquipélago.", "Here is the whole archipelago.");
  return tri("Готово.", "Feito.", "Done.");
}

export type ProblemKind = EarProblem | "lost" | "engine" | "silence" | "echo";
export const PROBLEM: Record<ProblemKind, Tri> = {
  denied: tri("Доступ к микрофону запрещён. Разрешите его в настройках сайта, значок слева от адреса, и включите микрофон снова.", "O acesso ao microfone foi recusado. Autorize-o nas definições do site, no ícone à esquerda do endereço, e ligue-o de novo.", "Microphone access is blocked. Allow it in the site settings, via the icon left of the address, then switch it on again."),
  policy: tri("Эта страница встроена в другую, и та не даёт доступ к микрофону. Откройте приложение в отдельной вкладке.", "Esta página está dentro de outra que não dá acesso ao microfone. Abra a aplicação num separador próprio.", "This page is embedded in another one that withholds the microphone. Open the app in its own tab."),
  missing: tri("Микрофон не найден. Подключите его и включите снова. Можно и написать вопрос, я отвечу вслух.", "Não encontrei nenhum microfone. Ligue-o e tente de novo. Também pode escrever, eu respondo em voz alta.", "No microphone found. Connect one and try again. You can also type, and I will answer aloud."),
  busy: tri("Микрофон занят другой программой. Закройте её и включите микрофон снова.", "O microfone está a ser usado por outro programa. Feche-o e tente de novo.", "Another program is using the microphone. Close it and try again."),
  insecure: tri("Браузер даёт микрофон только по защищённому адресу HTTPS.", "O navegador só dá acesso ao microfone em endereços HTTPS.", "Browsers only allow the microphone over HTTPS."),
  network: tri("Нет связи с сервером. Проверьте соединение и спросите ещё раз.", "Sem ligação ao servidor. Verifique a ligação e pergunte de novo.", "No connection to the server. Check your network and ask again."),
  failed: tri("Не удалось запустить распознавание речи. Обновите страницу и попробуйте снова.", "Não foi possível iniciar o reconhecimento de voz. Atualize a página e tente de novo.", "Speech recognition failed to start. Reload the page and try again."),
  lost: tri("Микрофон отключился. Проверьте подключение и включите его снова.", "O microfone desligou-se. Verifique a ligação e ligue-o de novo.", "The microphone disconnected. Check it and switch it on again."),
  engine: tri("Голосовой движок на сервере недоступен. Бесплатная замена: откройте страницу в Chrome, Edge или Safari, там есть встроенная речь.", "O motor de voz do servidor não está disponível. Alternativa gratuita: abra a página no Chrome, Edge ou Safari, que têm voz integrada.", "The server voice engine is unavailable. Free alternative: open the page in Chrome, Edge or Safari, which have built-in speech."),
  silence: tri("Пять минут тишины, поэтому микрофон выключен.", "Cinco minutos de silêncio, por isso desliguei o microfone.", "Five minutes of silence, so the microphone is off."),
  echo: tri("Слышу собственный голос из динамиков, поэтому перебивать голосом пока нельзя. В наушниках всё заработает, а остановить меня можно касанием.", "Ouço a minha própria voz nas colunas, por isso não me pode interromper a falar. Com auscultadores funciona; para me parar, toque na ilha.", "I can hear my own voice from the speakers, so voice interruption is off. Headphones fix it; tap the island to stop me."),
};
