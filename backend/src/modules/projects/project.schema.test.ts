import { describe, it, expect } from "@jest/globals";
import { createProjectSchema } from "./project.schema";

const validInput = {
  title: "Portfólio de arte",
  slug: "portfolio-de-arte",
  description: "Site de portfólio para uma artista",
};

describe("createProjectSchema", () => {
  it("aceita dados válidos e aplica os valores padrão", () => {
    const result = createProjectSchema.safeParse(validInput);

    expect(result.success).toBe(true);
    expect(result.data).toMatchObject({
      repositoryUrl: null,
      liveUrl: null,
      isPublished: false,
    });
  });

  it("rejeita slug com espaços ou letras maiúsculas", () => {
    const result = createProjectSchema.safeParse({
      ...validInput,
      slug: "Meu Projeto",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita link com protocolo javascript", () => {
    const result = createProjectSchema.safeParse({
      ...validInput,
      liveUrl: "javascript:alert('xss')",
    });

    expect(result.success).toBe(false);
  });
});