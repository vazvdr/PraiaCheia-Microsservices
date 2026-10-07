export function recuperarSenhaTemplate(
    link: string,
) {
    const imagemUrl = 'https://praiacheia.com.br/RecuperarSenhaTemplate.webp';

    return `
    <!DOCTYPE html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        >
        <title>Recuperação de senha - Praia Cheia</title>
      </head>

      <body
        style="
          margin: 0;
          padding: 0;
          background-color: #f4f4f4;
          font-family: Arial, Helvetica, sans-serif;
        "
      >
        <table
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="
            background-color: #f4f4f4;
            padding: 30px 15px;
          "
        >
          <tr>
            <td align="center">

              <table
                width="100%"
                cellpadding="0"
                cellspacing="0"
                border="0"
                style="
                  max-width: 600px;
                  background-color: #ffffff;
                  border-radius: 16px;
                  overflow: hidden;
                "
              >
                <tr>
                  <td
                    align="center"
                    style="
                      background-color: #FFD600;
                      padding: 35px 20px;
                    "
                  >
                    <a
                      href="${link}"
                      target="_blank"
                      style="
                        display: block;
                        text-decoration: none;
                      "
                    >
                      <img
                        src="${imagemUrl}"
                        alt="Praia Cheia"
                        width="260"
                        style="
                          display: block;
                          width: 260px;
                          max-width: 100%;
                          height: auto;
                          margin: 0 auto;
                          border: 0;
                          outline: none;
                          text-decoration: none;
                        "
                      >
                    </a>
                  </td>
                </tr>

                <tr>
                  <td
                    style="
                      padding: 35px 30px 20px;
                      color: #222222;
                    "
                  >
                    <h1
                      style="
                        margin: 0 0 20px;
                        font-size: 24px;
                        line-height: 32px;
                        text-align: center;
                        color: #222222;
                      "
                    >
                      Recuperação de senha
                    </h1>

                    <p
                      style="
                        margin: 0 0 15px;
                        font-size: 16px;
                        line-height: 25px;
                        color: #555555;
                      "
                    >
                      Olá!
                    </p>

                    <p
                      style="
                        margin: 0 0 15px;
                        font-size: 16px;
                        line-height: 25px;
                        color: #555555;
                      "
                    >
                      Recebemos uma solicitação para redefinir
                      a senha da sua conta no Praia Cheia.
                    </p>

                    <p
                      style="
                        margin: 0 0 25px;
                        font-size: 16px;
                        line-height: 25px;
                        color: #555555;
                      "
                    >
                      Para criar uma nova senha, clique na
                      imagem acima.
                    </p>

                    <p
                      style="
                        margin: 0;
                        font-size: 14px;
                        line-height: 22px;
                        color: #888888;
                        text-align: center;
                      "
                    >
                      Este link é válido por 5 minutos.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td
                    style="
                      padding: 20px 30px 30px;
                      border-top: 1px solid #eeeeee;
                    "
                  >
                    <p
                      style="
                        margin: 0;
                        font-size: 13px;
                        line-height: 20px;
                        color: #999999;
                        text-align: center;
                      "
                    >
                      Se você não solicitou a recuperação
                      da sua senha, ignore este e-mail.
                    </p>

                    <p
                      style="
                        margin: 12px 0 0;
                        font-size: 13px;
                        line-height: 20px;
                        color: #999999;
                        text-align: center;
                      "
                    >
                      Praia Cheia
                    </p>
                  </td>
                </tr>

              </table>

            </td>
          </tr>
        </table>
      </body>
    </html>
    `;
}