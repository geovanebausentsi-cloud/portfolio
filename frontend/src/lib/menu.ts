export interface MenuItem {
  label: string;
  href: string;
  description: string;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    label: "Projetos",
    href: "/projetos",
    description: "Veja os sites e sistemas que desenvolvi.",
  },
  {
    label: "Sobre mim",
    href: "/sobre",
    description: "Quem sou, minha formação e as tecnologias que uso.",
  },
  {
    label: "Contato",
    href: "/contato",
    description: "E-mail, GitHub e outras formas de falar comigo.",
  },
  {
    label: "Faça um orçamento",
    href: "/orcamento",
    description: "Conte sua ideia e receba uma proposta para o seu projeto.",
  },
];