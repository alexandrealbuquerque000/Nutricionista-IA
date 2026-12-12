import type { MealComboSuggestion, MealConfig, MenuTheme } from '../types/nutrition';

export function getDefaultMealConfigs(): MealConfig[] {
  return [
    { id: 'cafe', name: 'Café da Manhã', time: '07:30', enabled: true, sizeMultiplier: 1.0, shareWeight: 1.05, templateType: 'cafe' },
    { id: 'lanche_manha', name: 'Lanche da Manhã', time: '10:00', enabled: true, sizeMultiplier: 1.0, shareWeight: 0.55, templateType: 'lanche_manha' },
    { id: 'almoco', name: 'Almoço', time: '12:30', enabled: true, sizeMultiplier: 1.0, shareWeight: 1.65, templateType: 'principal' },
    { id: 'lanche_tarde', name: 'Lanche da Tarde', time: '16:00', enabled: true, sizeMultiplier: 1.0, shareWeight: 0.85, templateType: 'lanche_tarde' },
    { id: 'jantar', name: 'Jantar', time: '19:30', enabled: true, sizeMultiplier: 1.0, shareWeight: 1.40, templateType: 'principal' },
    { id: 'ceia', name: 'Ceia', time: '22:00', enabled: true, sizeMultiplier: 1.0, shareWeight: 0.50, templateType: 'ceia' },
  ];
}

export const MENU_THEMES: MenuTheme[] = [
  {
    name: 'Plano 1: Clássico Brasileiro',
    meals: {
      cafe: [
        { groupCode: 'F', foodName: 'Pão francês (com ou sem miolo)', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1 },
        { groupCode: 'H', foodName: 'Leite desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Mamão papaia ou formosa', portions: 1 },
      ],
      lanche_manha: [
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
        { groupCode: 'I', foodName: 'Castanha-do-pará', portions: 1 },
      ],
      almoco: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1.25 },
        { groupCode: 'D', foodName: 'Feijão (carioca, preto, fradinho)', portions: 1 },
        { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1.25 },
        { groupCode: 'A', foodName: 'Brócolis cozido', portions: 1 },
        { groupCode: 'A', foodName: 'Alface (crespa, lisa ou americana)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      lanche_tarde: [
        { groupCode: 'F', foodName: 'Pão de forma tradicional ou integral', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'G', foodName: 'Maçã (fuji ou gala)', portions: 1 },
      ],
      jantar: [
        { groupCode: 'B', foodName: 'Batata doce cozida/assada', portions: 1 },
        { groupCode: 'E', foodName: 'Carne de vaca magra (patinho/alcatra)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Abobrinha refogada', portions: 1 },
        { groupCode: 'A', foodName: 'Tomate (salada ou cereja)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      ceia: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Morango', portions: 1 },
      ],
      pre_treino: [
        { groupCode: 'B', foodName: 'Goma de tapioca hidratada', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
      pos_treino: [
        { groupCode: 'E', foodName: 'Whey Protein (concentrado/isolado)', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
      lanche_proteico: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Morango', portions: 1 },
        { groupCode: 'I', foodName: 'Castanha-do-pará', portions: 1 },
      ],
    },
  },
  {
    name: 'Plano 2: Prático & Dia Corrido',
    meals: {
      cafe: [
        { groupCode: 'B', foodName: 'Goma de tapioca hidratada', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'H', foodName: 'Leite desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
      lanche_manha: [
        { groupCode: 'G', foodName: 'Maçã (fuji ou gala)', portions: 1 },
        { groupCode: 'I', foodName: 'Pasta de amendoim integral', portions: 1 },
      ],
      almoco: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1.25 },
        { groupCode: 'D', foodName: 'Lentilha cozida', portions: 1 },
        { groupCode: 'E', foodName: 'Carne moída magra (patinho/músculo)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Cenoura cozida ou crua', portions: 1 },
        { groupCode: 'A', foodName: 'Tomate (salada ou cereja)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      lanche_tarde: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'B', foodName: 'Aveia em flocos / Farelo de aveia', portions: 0.75 },
        { groupCode: 'G', foodName: 'Morango', portions: 1 },
      ],
      jantar: [
        { groupCode: 'B', foodName: 'Batata inglesa cozida/assada', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1.5 },
        { groupCode: 'A', foodName: 'Espinafre', portions: 1 },
        { groupCode: 'C', foodName: 'Abobrinha refogada', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 0.75 },
      ],
      ceia: [
        { groupCode: 'H', foodName: 'Leite desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Pera', portions: 1 },
      ],
      pre_treino: [
        { groupCode: 'F', foodName: 'Pão de forma tradicional ou integral', portions: 1 },
        { groupCode: 'G', foodName: 'Uva (rubi, itália ou sem semente)', portions: 1 },
      ],
      pos_treino: [
        { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1 },
        { groupCode: 'B', foodName: 'Batata inglesa cozida/assada', portions: 1 },
      ],
      lanche_proteico: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
    },
  },
  {
    name: 'Plano 3: Leve & Mediterrâneo',
    meals: {
      cafe: [
        { groupCode: 'F', foodName: 'Pão de forma tradicional ou integral', portions: 1 },
        { groupCode: 'H', foodName: 'Ricota fresca ou queijo cottage', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1 },
        { groupCode: 'G', foodName: 'Melão', portions: 1 },
      ],
      lanche_manha: [
        { groupCode: 'G', foodName: 'Pera', portions: 1 },
        { groupCode: 'I', foodName: 'Nozes ou Amêndoas', portions: 1 },
      ],
      almoco: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1 },
        { groupCode: 'D', foodName: 'Grão-de-bico cozido', portions: 1 },
        { groupCode: 'E', foodName: 'Filé de peixe (tilápia, pescada, merluza)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Abobrinha refogada', portions: 1 },
        { groupCode: 'A', foodName: 'Rúcula', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      lanche_tarde: [
        { groupCode: 'F', foodName: 'Torrada integral ou tradicional', portions: 1 },
        { groupCode: 'H', foodName: 'Ricota fresca ou queijo cottage', portions: 1 },
        { groupCode: 'G', foodName: 'Uva (rubi, itália ou sem semente)', portions: 1 },
      ],
      jantar: [
        { groupCode: 'B', foodName: 'Mandioquinha / Batata-baroa', portions: 1 },
        { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1.25 },
        { groupCode: 'C', foodName: 'Vagem cozida', portions: 1 },
        { groupCode: 'A', foodName: 'Tomate (salada ou cereja)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      ceia: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Kiwi', portions: 1 },
      ],
      pre_treino: [
        { groupCode: 'B', foodName: 'Batata doce cozida/assada', portions: 1 },
        { groupCode: 'G', foodName: 'Maçã (fuji ou gala)', portions: 1 },
      ],
      pos_treino: [
        { groupCode: 'E', foodName: 'Filé de peixe (tilápia, pescada, merluza)', portions: 1.25 },
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1 },
      ],
      lanche_proteico: [
        { groupCode: 'H', foodName: 'Ricota fresca ou queijo cottage', portions: 1 },
        { groupCode: 'G', foodName: 'Pera', portions: 1 },
      ],
    },
  },
  {
    name: 'Plano 4: Nordestino & Raízes',
    meals: {
      cafe: [
        { groupCode: 'B', foodName: 'Cuscuz de milho cozido', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'G', foodName: 'Mamão papaia ou formosa', portions: 1 },
      ],
      lanche_manha: [
        { groupCode: 'G', foodName: 'Tangerina / Mexerica / Bergamota', portions: 1 },
        { groupCode: 'I', foodName: 'Castanha de caju torrada sem sal', portions: 1 },
      ],
      almoco: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1 },
        { groupCode: 'D', foodName: 'Feijão (carioca, preto, fradinho)', portions: 1 },
        { groupCode: 'E', foodName: 'Carne de vaca magra (patinho/alcatra)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Abóbora cabotiá / moranga', portions: 1 },
        { groupCode: 'A', foodName: 'Repolho (branco ou roxo)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      lanche_tarde: [
        { groupCode: 'B', foodName: 'Goma de tapioca hidratada', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'G', foodName: 'Manga (palmer ou tommy)', portions: 1 },
      ],
      jantar: [
        { groupCode: 'B', foodName: 'Mandioca / Aipim cozido', portions: 1 },
        { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1.25 },
        { groupCode: 'C', foodName: 'Quiabo refogado', portions: 1 },
        { groupCode: 'A', foodName: 'Alface (crespa, lisa ou americana)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      ceia: [
        { groupCode: 'H', foodName: 'Coalhada natural', portions: 1 },
        { groupCode: 'G', foodName: 'Goiaba (vermelha ou branca)', portions: 1 },
      ],
      pre_treino: [
        { groupCode: 'B', foodName: 'Cuscuz de milho cozido', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
      pos_treino: [
        { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1.25 },
        { groupCode: 'B', foodName: 'Mandioca / Aipim cozido', portions: 1 },
      ],
      lanche_proteico: [
        { groupCode: 'H', foodName: 'Coalhada natural', portions: 1 },
        { groupCode: 'G', foodName: 'Manga (palmer ou tommy)', portions: 1 },
      ],
    },
  },
  {
    name: 'Plano 5: Alta Saciedade & Fibras',
    meals: {
      cafe: [
        { groupCode: 'B', foodName: 'Aveia em flocos / Farelo de aveia', portions: 1 },
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
        { groupCode: 'I', foodName: 'Semente de chia ou linhaça', portions: 1 },
      ],
      lanche_manha: [
        { groupCode: 'G', foodName: 'Goiaba (vermelha ou branca)', portions: 1 },
        { groupCode: 'I', foodName: 'Castanha-do-pará', portions: 1 },
      ],
      almoco: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1 },
        { groupCode: 'D', foodName: 'Feijão (carioca, preto, fradinho)', portions: 1 },
        { groupCode: 'E', foodName: 'Carne de porco magra (lombo/filé mignon)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Cenoura cozida ou crua', portions: 1 },
        { groupCode: 'A', foodName: 'Couve refogada/crua', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      lanche_tarde: [
        { groupCode: 'F', foodName: 'Pão sírio / Pão folha (Rap10)', portions: 1 },
        { groupCode: 'E', foodName: 'Atum sólido em água (escorrido)', portions: 0.75 },
        { groupCode: 'A', foodName: 'Tomate (salada ou cereja)', portions: 1 },
        { groupCode: 'G', foodName: 'Laranja (pera ou lima)', portions: 1 },
      ],
      jantar: [
        { groupCode: 'B', foodName: 'Macarrão cozido (tradicional/integral)', portions: 1.25 },
        { groupCode: 'E', foodName: 'Carne moída magra (patinho/músculo)', portions: 1.25 },
        { groupCode: 'A', foodName: 'Brócolis cozido', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 0.75 },
      ],
      ceia: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Ameixa vermelha fresca', portions: 1 },
      ],
      pre_treino: [
        { groupCode: 'B', foodName: 'Aveia em flocos / Farelo de aveia', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
      pos_treino: [
        { groupCode: 'E', foodName: 'Whey Protein (concentrado/isolado)', portions: 1 },
        { groupCode: 'G', foodName: 'Maçã (fuji ou gala)', portions: 1 },
      ],
      lanche_proteico: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'I', foodName: 'Semente de chia ou linhaça', portions: 1 },
      ],
    },
  },
  {
    name: 'Plano 6: Ovolactovegetariano',
    meals: {
      cafe: [
        { groupCode: 'F', foodName: 'Pão de forma tradicional ou integral', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1.5 },
        { groupCode: 'I', foodName: 'Abacate fresco', portions: 1 },
        { groupCode: 'G', foodName: 'Mamão papaia ou formosa', portions: 1 },
      ],
      lanche_manha: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Morango', portions: 1 },
        { groupCode: 'I', foodName: 'Semente de chia ou linhaça', portions: 1 },
      ],
      almoco: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1.25 },
        { groupCode: 'D', foodName: 'Lentilha cozida', portions: 1.25 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1.5 },
        { groupCode: 'C', foodName: 'Abóbora cabotiá / moranga', portions: 1 },
        { groupCode: 'A', foodName: 'Rúcula', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      lanche_tarde: [
        { groupCode: 'F', foodName: 'Biscoito de arroz integral', portions: 1 },
        { groupCode: 'I', foodName: 'Pasta de amendoim integral', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
      jantar: [
        { groupCode: 'B', foodName: 'Batata doce cozida/assada', portions: 1 },
        { groupCode: 'D', foodName: 'Grão-de-bico cozido', portions: 1.25 },
        { groupCode: 'E', foodName: 'Tofu firme (proteína vegetal)', portions: 1 },
        { groupCode: 'A', foodName: 'Brócolis cozido', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
      ceia: [
        { groupCode: 'H', foodName: 'Leite desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Maçã (fuji ou gala)', portions: 1 },
      ],
      pre_treino: [
        { groupCode: 'B', foodName: 'Batata doce cozida/assada', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
      pos_treino: [
        { groupCode: 'E', foodName: 'Tofu firme (proteína vegetal)', portions: 1 },
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1 },
      ],
      lanche_proteico: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Morango', portions: 1 },
      ],
    },
  },
];

export const MEAL_COMBO_SUGGESTIONS: {
  cafe: MealComboSuggestion[];
  principal: MealComboSuggestion[];
  lanche: MealComboSuggestion[];
} = {
  cafe: [
    {
      label: 'Pão francês na chapa + Ovos mexidos + Leite + Mamão',
      items: [
        { groupCode: 'F', foodName: 'Pão francês (com ou sem miolo)', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1 },
        { groupCode: 'H', foodName: 'Leite desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Mamão papaia ou formosa', portions: 1 },
      ],
    },
    {
      label: 'Tapioca com queijo branco + Café com leite + Banana',
      items: [
        { groupCode: 'B', foodName: 'Goma de tapioca hidratada', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'H', foodName: 'Leite desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
    },
    {
      label: 'Cuscuz de milho + Ovos mexidos + Queijo minas + Laranja',
      items: [
        { groupCode: 'B', foodName: 'Cuscuz de milho cozido', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'G', foodName: 'Laranja (pera ou lima)', portions: 1 },
      ],
    },
    {
      label: 'Aveia com iogurte natural, banana e chia',
      items: [
        { groupCode: 'B', foodName: 'Aveia em flocos / Farelo de aveia', portions: 1 },
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
        { groupCode: 'I', foodName: 'Semente de chia ou linhaça', portions: 1 },
      ],
    },
    {
      label: 'Pão integral com ricota + Ovos mexidos + Melão',
      items: [
        { groupCode: 'F', foodName: 'Pão de forma tradicional ou integral', portions: 1 },
        { groupCode: 'H', foodName: 'Ricota fresca ou queijo cottage', portions: 1 },
        { groupCode: 'E', foodName: 'Ovo inteiro (cozido, mexido ou omelete)', portions: 1 },
        { groupCode: 'G', foodName: 'Melão', portions: 1 },
      ],
    },
  ],
  principal: [
    {
      label: 'Clássico: Arroz + Feijão + Frango grelhado + Brócolis + Salada',
      items: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1.25 },
        { groupCode: 'D', foodName: 'Feijão (carioca, preto, fradinho)', portions: 1 },
        { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1.25 },
        { groupCode: 'A', foodName: 'Brócolis cozido', portions: 1 },
        { groupCode: 'A', foodName: 'Alface (crespa, lisa ou americana)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
    },
    {
      label: 'Carne Magra: Arroz + Feijão + Patinho grelhado + Cenoura + Salada',
      items: [
        { groupCode: 'B', foodName: 'Arroz branco ou integral', portions: 1.25 },
        { groupCode: 'D', foodName: 'Feijão (carioca, preto, fradinho)', portions: 1 },
        { groupCode: 'E', foodName: 'Carne de vaca magra (patinho/alcatra)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Cenoura cozida ou crua', portions: 1 },
        { groupCode: 'A', foodName: 'Tomate (salada ou cereja)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
    },
    {
      label: 'Peixe Leve: Batata inglesa + Tilápia grelhada + Abobrinha + Salada',
      items: [
        { groupCode: 'B', foodName: 'Batata inglesa cozida/assada', portions: 1.25 },
        { groupCode: 'E', foodName: 'Filé de peixe (tilápia, pescada, merluza)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Abobrinha refogada', portions: 1 },
        { groupCode: 'A', foodName: 'Rúcula', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
    },
    {
      label: 'Fit & Raízes: Batata doce + Frango grelhado + Vagem + Salada',
      items: [
        { groupCode: 'B', foodName: 'Batata doce cozida/assada', portions: 1.25 },
        { groupCode: 'E', foodName: 'Filé de peito de frango grelhado', portions: 1.25 },
        { groupCode: 'C', foodName: 'Vagem cozida', portions: 1 },
        { groupCode: 'A', foodName: 'Alface (crespa, lisa ou americana)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
    },
    {
      label: 'Macarrão & Carne Moída: Macarrão + Patinho moído + Brócolis + Salada',
      items: [
        { groupCode: 'B', foodName: 'Macarrão cozido (tradicional/integral)', portions: 1.25 },
        { groupCode: 'E', foodName: 'Carne moída magra (patinho/músculo)', portions: 1.25 },
        { groupCode: 'A', foodName: 'Brócolis cozido', portions: 1 },
        { groupCode: 'A', foodName: 'Tomate (salada ou cereja)', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 0.75 },
      ],
    },
    {
      label: 'Mandioca & Carne: Mandioca cozida + Feijão + Carne magra + Abóbora',
      items: [
        { groupCode: 'B', foodName: 'Mandioca / Aipim cozido', portions: 1 },
        { groupCode: 'D', foodName: 'Feijão (carioca, preto, fradinho)', portions: 1 },
        { groupCode: 'E', foodName: 'Carne de vaca magra (patinho/alcatra)', portions: 1.25 },
        { groupCode: 'C', foodName: 'Abóbora cabotiá / moranga', portions: 1 },
        { groupCode: 'I', foodName: 'Azeite de oliva extra virgem', portions: 1 },
      ],
    },
  ],
  lanche: [
    {
      label: 'Iogurte natural + Banana + Castanha-do-pará',
      items: [
        { groupCode: 'H', foodName: 'Iogurte natural desnatado', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
        { groupCode: 'I', foodName: 'Castanha-do-pará', portions: 1 },
      ],
    },
    {
      label: 'Pão integral com queijo minas + Maçã',
      items: [
        { groupCode: 'F', foodName: 'Pão de forma tradicional ou integral', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'G', foodName: 'Maçã (fuji ou gala)', portions: 1 },
      ],
    },
    {
      label: 'Tapioca com queijo branco + Morangos',
      items: [
        { groupCode: 'B', foodName: 'Goma de tapioca hidratada', portions: 1 },
        { groupCode: 'H', foodName: 'Queijo minas frescal / branco', portions: 1 },
        { groupCode: 'G', foodName: 'Morango', portions: 1 },
      ],
    },
    {
      label: 'Torradas integrais com ricota/cottage + Uvas',
      items: [
        { groupCode: 'F', foodName: 'Torrada integral ou tradicional', portions: 1 },
        { groupCode: 'H', foodName: 'Ricota fresca ou queijo cottage', portions: 1 },
        { groupCode: 'G', foodName: 'Uva (rubi, itália ou sem semente)', portions: 1 },
      ],
    },
    {
      label: 'Biscoito de arroz com pasta de amendoim + Banana',
      items: [
        { groupCode: 'F', foodName: 'Biscoito de arroz integral', portions: 1 },
        { groupCode: 'I', foodName: 'Pasta de amendoim integral', portions: 1 },
        { groupCode: 'G', foodName: 'Banana-prata ou banana-maçã', portions: 1 },
      ],
    },
  ],
};

export function getComboSuggestionsForMeal(mCfg?: MealConfig | null): MealComboSuggestion[] {
  const tpl = mCfg && mCfg.templateType ? mCfg.templateType : 'lanche_tarde';
  if (tpl === 'cafe') return MEAL_COMBO_SUGGESTIONS.cafe;
  if (tpl === 'principal') return MEAL_COMBO_SUGGESTIONS.principal;
  return MEAL_COMBO_SUGGESTIONS.lanche;
}
