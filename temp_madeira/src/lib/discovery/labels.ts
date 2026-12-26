import { tri, type Tri } from "@/lib/ai/phrases";

export type Confidence = "confirmed" | "hypothesis" | "unknown";
export const CONFIDENCE: Confidence[] = ["confirmed", "hypothesis", "unknown"];

/** Подписи для интерфейса и голоса. */
export const CONFIDENCE_LABEL: Record<Confidence, Tri> = {
  confirmed: tri("Подтверждено источниками", "Confirmado por fontes", "Confirmed by sources"),
  hypothesis: tri("Гипотеза двойника", "Hipótese do gémeo digital", "Digital twin hypothesis"),
  unknown: tri("Данных мало", "Faltam dados", "Insufficient data"),
};
export const CATEGORY_LABEL: Record<string, Tri> = {
  relief: tri("Рельеф и вершины", "Relevo e cumes", "Relief and summits"),
  water: tri("Вода", "Água", "Water"),
  forest: tri("Лес и охрана природы", "Floresta e conservação", "Forest and conservation"),
  energy: tri("Энергетика", "Energia", "Energy"),
  geology: tri("Геология", "Geologia", "Geology"),
  abandoned: tri("Заброшенное и неиспользуемое", "Abandonado e sem uso", "Abandoned and unused"),
  remoteness: tri("Малоизученные места", "Locais pouco estudados", "Little-studied places"),
  spatial: tri("Пространственные связи", "Relações espaciais", "Spatial relationships"),
  infrastructure: tri("Инфраструктура", "Infraestrutura", "Infrastructure"),
};
