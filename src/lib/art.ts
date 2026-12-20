import { type Bilingual, term } from "./locale";

// Source aspect ratios are kept even when a layout crops an illustration.
export const art = {
  cover: [1983, 793],
  ambition: [1774, 887],
  choice: [1983, 793],
  coffee: [1774, 887],
  discovery: [1983, 793],
  energy: [1983, 793],
  history: [1983, 793],
  mathematics: [1983, 793],
  music: [1983, 793],
  services: [1983, 793],
  world: [1983, 793],
  records: [1774, 887],
  orbit: [1774, 887],
  race: [1774, 887],
  shop: [1774, 887],
  conversation: [1774, 887],
  pedro: [1320, 768],
} as const;

export type Art = keyof typeof art;

export const captions = {
  cover: term(
    "A single customer in a red theater seat faces a thousand robot accountants competing for their attention.",
    "Uma pessoa em uma poltrona vermelha diante de mil robôs contadores disputando sua atenção.",
  ),
  shop: term(
    "One red shoe on display beside an endless warehouse.",
    "Um tênis vermelho na vitrine ao lado de um depósito sem fim.",
  ),
  history: term(
    "A spiral traces two centuries of work, from farming to automation.",
    "Uma espiral percorre dois séculos de trabalho, da agricultura à automação.",
  ),
  race: term(
    "A shoe designer watches two runners reach the finish line.",
    "Uma designer observa dois corredores na linha de chegada.",
  ),
  records: term(
    "A listener hears a record chosen by a friend in a vast music library.",
    "Um rapaz ouve o disco que uma amiga escolheu pra ele entre milhares de outros.",
  ),
  energy: term(
    "A steam engine passes a modern data center.",
    "Uma locomotiva a vapor passa por um centro de dados.",
  ),
  discovery: term(
    "A strand of DNA unravels into a spiral galaxy.",
    "Uma fita de DNA se transforma em uma galáxia espiral.",
  ),
  mathematics: term(
    "A mathematician traces a route through a maze of machines.",
    "Um matemático traça um caminho por um labirinto de máquinas.",
  ),
  world: term(
    "A theater audience watches the Earth rise above the stage.",
    "A plateia de um teatro vê a Terra surgir sobre o palco.",
  ),
  orbit: term(
    "Sunrise over Earth, with a garden in orbit.",
    "O nascer do sol sobre a Terra e um jardim em órbita.",
  ),
  choice: term(
    "A friend introduces a customer to one accountant among thousands.",
    "No meio de milhares de opções, uma amiga apresenta um contador a um cliente.",
  ),
  ambition: term(
    "A builder looks out over a growing city at sunrise.",
    "Um construtor observa a cidade em expansão ao nascer do sol.",
  ),
} as const satisfies Partial<Record<Art, Bilingual>>;
export type ShareArt = keyof typeof captions;

export function sharingImage(name: ShareArt) {
  return `/media/${name}-share.jpg`;
}

export function sizesFor(name: Art) {
  const [width] = art[name];
  return name === "pedro" ? [256, 512, 960] : [560, 960, 1360, width];
}

export function variant(name: Art, width: number) {
  return `/media/${name}-${width}.webp`;
}
