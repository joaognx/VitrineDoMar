import "./Rodapé.css";
import { Link } from "react-router-dom";

const ajuda = [
  { nome: "Sobre nós", link: "/sobre" },
  { nome: "Trocas e devoluções", link: "/troca" },
  { nome: "Entre em contato", link: "/ctt" },
  { nome: "Política de privacidade", link: "/priv" },
];

const contatos = [
  { nome: "WhatsApp", link: "https://api.whatsapp.com/send/?phone=5599984579458&text=Ol%C3%A1%2C+Vitrine+do+Mar&type=phone_number&app_absent=0" },
  { nome: "Instagram", link: "https://www.instagram.com/lojavitrinedomar/" },
];

export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="menu-ajuda">
        <nav className="menu-coluna" aria-labelledby="rodape-duvidas">
          <h2 id="rodape-duvidas">Dúvidas</h2>
          <ul>
            {ajuda.map((help) => (
              <li key={help.link}>
                <Link to={help.link} className="menu-link">{help.nome}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="menu-coluna">
          <h2>Permaneça conectado</h2>
          <ul>
            {contatos.map((cont) => (
              <li key={cont.nome}>
                <a href={cont.link} className="menu-link" target="_blank" rel="noopener noreferrer">
                  {cont.nome}
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="menu-coluna">
          <h2>Loja física</h2>
          <address>
            Avenida Manoel Matias<br />
            Bernardo do Mearim – MA<br />
            <a href="tel:+5599984579458" className="menu-link">(99) 98457-9458</a>
          </address>
        </div>
      </div>

      <div className="rodape-legal">
        <p>© {new Date().getFullYear()} Vitrine do Mar. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
