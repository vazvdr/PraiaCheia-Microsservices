export function recuperarSenhaTemplate(
    link: string,
) {
    return `
    <h2>Praia Cheia</h2>

    <p>Clique abaixo para redefinir sua senha.</p>

    <a href="${link}">
      Redefinir senha
    </a>
  `;
}