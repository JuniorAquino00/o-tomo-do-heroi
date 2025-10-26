// Sistema de itens iniciais por classe

export interface InitialItem {
  name: string;
  description: string;
  itemType: "weapon" | "armor" | "potion" | "tool" | "treasure" | "other";
  quantity: string;
}

export const INITIAL_ITEMS_BY_CLASS: Record<string, InitialItem[]> = {
  "Guerreiro": [
    { name: "Espada Longa", description: "Uma espada de aço bem equilibrada", itemType: "weapon", quantity: "1" },
    { name: "Escudo de Madeira", description: "Escudo resistente de carvalho", itemType: "armor", quantity: "1" },
    { name: "Armadura de Couro", description: "Armadura leve e flexível", itemType: "armor", quantity: "1" },
    { name: "Poção de Cura Menor", description: "Restaura 2d4+2 pontos de vida", itemType: "potion", quantity: "2" },
  ],
  
  "Mago": [
    { name: "Cajado Arcano", description: "Cajado de madeira entalhado com runas", itemType: "weapon", quantity: "1" },
    { name: "Grimório", description: "Livro de magias e conhecimento arcano", itemType: "tool", quantity: "1" },
    { name: "Manto de Viajante", description: "Manto simples com capuz", itemType: "armor", quantity: "1" },
    { name: "Poção de Mana", description: "Restaura slots de magia", itemType: "potion", quantity: "2" },
  ],
  
  "Ladino": [
    { name: "Adaga", description: "Lâmina curta e afiada", itemType: "weapon", quantity: "2" },
    { name: "Ferramentas de Ladrão", description: "Kit para abrir fechaduras", itemType: "tool", quantity: "1" },
    { name: "Armadura de Couro Leve", description: "Armadura silenciosa e flexível", itemType: "armor", quantity: "1" },
    { name: "Corda (15m)", description: "Corda resistente de cânhamo", itemType: "tool", quantity: "1" },
  ],
  
  "Clérigo": [
    { name: "Maça", description: "Arma contundente sagrada", itemType: "weapon", quantity: "1" },
    { name: "Escudo com Símbolo Sagrado", description: "Escudo gravado com símbolo divino", itemType: "armor", quantity: "1" },
    { name: "Cota de Malha", description: "Armadura de anéis entrelaçados", itemType: "armor", quantity: "1" },
    { name: "Poção de Cura Maior", description: "Restaura 4d4+4 pontos de vida", itemType: "potion", quantity: "2" },
  ],
  
  "Paladino": [
    { name: "Espada Longa", description: "Espada abençoada", itemType: "weapon", quantity: "1" },
    { name: "Escudo Pesado", description: "Grande escudo de metal", itemType: "armor", quantity: "1" },
    { name: "Armadura de Placas", description: "Armadura completa de metal", itemType: "armor", quantity: "1" },
    { name: "Símbolo Sagrado", description: "Medalhão com poder divino", itemType: "tool", quantity: "1" },
  ],
  
  "Bárbaro": [
    { name: "Machado de Batalha", description: "Grande machado de duas mãos", itemType: "weapon", quantity: "1" },
    { name: "Machado de Arremesso", description: "Machado pequeno para arremessar", itemType: "weapon", quantity: "2" },
    { name: "Peles de Animal", description: "Armadura feita de peles", itemType: "armor", quantity: "1" },
    { name: "Corda (15m)", description: "Corda resistente", itemType: "tool", quantity: "1" },
  ],
  
  "Ranger": [
    { name: "Arco Longo", description: "Arco de madeira flexível", itemType: "weapon", quantity: "1" },
    { name: "Flechas", description: "Flechas bem feitas", itemType: "weapon", quantity: "20" },
    { name: "Espada Curta", description: "Espada leve para combate corpo a corpo", itemType: "weapon", quantity: "1" },
    { name: "Armadura de Couro", description: "Armadura leve", itemType: "armor", quantity: "1" },
  ],
};

export function getInitialItemsForClass(className: string): InitialItem[] {
  return INITIAL_ITEMS_BY_CLASS[className] || [];
}

export const AVAILABLE_CLASSES = Object.keys(INITIAL_ITEMS_BY_CLASS);

