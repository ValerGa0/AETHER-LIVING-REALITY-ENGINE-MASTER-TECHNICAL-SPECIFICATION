import type { BaseId, LayerId, LightId } from "@/components/scene/engine";
import type { Lang } from "./lang";

/** Голосовые команды на трёх языках. Выполняются сразу, без языковой модели. */
export type WorldCommand =
  | { do: "layer"; id: LayerId; on: boolean }
  | { do: "base"; id: BaseId }
  | { do: "light"; id: LightId }
  | { do: "zoom"; factor: number }
  | { do: "home" }
  | { do: "north" };
export type TalkCommand = { do: "stop" | "mute" | "end" | "repeat" | "louder" | "quieter" | "faster" | "slower" } | { do: "lang"; lang: Lang | "auto" };
export type VoiceCommand = WorldCommand | TalkCommand;

const re = (s: string) => new RegExp(`(?<!\\p{L})(?:${s})(?!\\p{L})`, "iu");
const ON = re("покажи|включи|открой|добавь|выведи|mostra|mostre|liga|ativa|show|display|turn on|enable");
const OFF = re("убери|скрой|выключи|отключи|спрячь|esconde|desliga|tira|hide|turn off|remove|disable");
const LAYERS: [LayerId, RegExp][] = [
  ["levadas", re("левад\\p{L}*|levadas?")],
  ["roads", re("дорог\\p{L}*|roads?|estradas?")],
  ["streams", re("ручь\\p{L}*|рек[аиу]|streams?|rivers?|ribeiras?")],
  ["weather", re("(?:метео)?станци\\p{L}*|(?:weather )?stations?|estações")],
  ["flights", re("самол[её]т\\p{L}*|planes?|aircraft|flights|aviões")],
  ["quakes", re("землетрясени\\p{L}*|earthquakes?|sismos?")],
  ["buildings", re("здани\\p{L}*|дома|buildings?|edifícios")],
  ["admin", re("границ\\p{L}*|borders?|boundaries|limites|fronteiras")],
  ["labels", re("названи\\p{L}*|подпис\\p{L}*|labels?|names|nomes")],
  ["protected", re("охраняем\\p{L}*|заповедник\\p{L}*|protected areas?|áreas protegidas")],
  ["landcover", re("землепользовани\\p{L}*|land use|uso do solo")],
];

export function parseCommand(text: string): VoiceCommand | null {
  const q = text.trim().toLowerCase().replace(/[.!?…]+$/, "");
  const count = q.split(/\s+/).length;
  if (count <= 3 && re("стоп|хватит|замолчи|помолчи|тихо|подожди|погоди|достаточно|остановись|перестань|молчи|stop|quiet|enough|be quiet|shut up|hold on|wait|pára|para|chega|silêncio|cala-te|espera|basta").test(q)) return { do: "stop" };
  if (count > 8) return null;
  if (re("(?:выключи|отключи|убери) микрофон|не слушай|(?:mute|turn off|switch off)(?: the)? (?:mic|microphone)|stop listening|(?:desliga|desativa) o microfone").test(q)) return { do: "mute" };
  if (count <= 4 && re("пока|до свидания|до встречи|закончим|goodbye|bye|see you|adeus|até logo|até à próxima").test(q)) return { do: "end" };
  if (count <= 5 && re("повтори|ещё раз|repeat|say (?:that|it) again|repete|outra vez").test(q)) return { do: "repeat" };
  if (re("говори|отвечай|перейди|speak|talk|answer|fala|responde").test(q)) {
    if (re("(?:по-?\\s?|на )?русск\\p{L}*|russian|russo").test(q)) return { do: "lang", lang: "ru" };
    if (re("(?:по-?\\s?|на )?португальск\\p{L}*|portuguese|português").test(q)) return { do: "lang", lang: "pt" };
    if (re("(?:по-?\\s?|на )?английск\\p{L}*|english|inglês").test(q)) return { do: "lang", lang: "en" };
  }
  if (re("громче|louder|mais alto").test(q)) return { do: "louder" };
  if (re("тише|quieter|softer|mais baixo").test(q)) return { do: "quieter" };
  if (re("медленнее|помедленнее|slower|mais devagar").test(q)) return { do: "slower" };
  if (re("быстрее|побыстрее|faster|mais (?:rápido|depressa)").test(q)) return { do: "faster" };

  if (re("приблизь(?:ся)?|ближе|zoom in|closer|aproxima|mais perto").test(q)) return { do: "zoom", factor: 0.5 };
  if (re("отдали(?:сь)?|подальше|дальше|zoom out|further|farther|afasta|mais longe").test(q)) return { do: "zoom", factor: 2 };
  if (re("(?:весь|покажи) архипелаг|все острова|(?:the )?whole archipelago|all (?:the )?islands|(?:todo o |o )arquipélago|todas as ilhas").test(q)) return { do: "home" };
  if (re("на север|(?:turn|face) north|para norte").test(q) && re("поверни\\p{L}*|разверни\\p{L}*|turn|face|roda|vira").test(q)) return { do: "north" };

  const on = ON.test(q) || re("сделай|make it|põe").test(q);
  const off = OFF.test(q);
  if (!on && !off) return null;
  for (const [id, r] of LAYERS) if (r.test(q)) return { do: "layer", id, on: !off };
  if (off) return null;
  if (re("дно(?: океана)?|рельеф|sea ?(?:bed|floor)|relief|terrain|fundo do mar|relevo").test(q)) return { do: "base", id: "relief" };
  if (re("из космоса|со спутника|from space|satellite (?:view|image)|do espaço").test(q)) return { do: "base", id: "viirs" };
  if (re("(?:обычн|детальн)\\p{L}* (?:карт|вид|снимк)\\p{L}*|(?:normal|detailed) (?:map|view|images)|imagens normais").test(q)) return { do: "base", id: "esri" };
  if (re("утро|рассвет|morning|sunrise|manhã|nascer do sol").test(q)) return { do: "light", id: "morning" };
  if (re("вечер|закат|evening|sunset|pôr do sol|entardecer").test(q)) return { do: "light", id: "evening" };
  if (re("солнце сейчас|как сейчас|real sun|sol (?:agora|real)").test(q)) return { do: "light", id: "now" };
  if (re("день|daylight|luz do dia").test(q)) return { do: "light", id: "day" };
  return null;
}
