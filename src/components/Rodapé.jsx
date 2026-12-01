import "./Rodapé.css";
import { Link } from "react-router-dom";
import { useLoja, linkWhatsAppLoja } from "../contexts/loja.js";

const ajuda = [
  { nome: "Sobre nós", link: "/sobre" },
  { nome: "Trocas e devoluções", link: "/troca" },
  { nome: "Entre em contato", link: "/ctt" },
  { nome: "Política de privacidade", link: "/priv" },
];

export default function Rodape() {
  const loja = useLoja();
  const tel = loja.telefone.replace(/\D/g, "");
  const contatos = [
    loja.whatsapp && { nome: "WhatsApp", link: linkWhatsAppLoja(loja, `Olá, ${loja.nome}!`) },
    loja.instagram && { nome: "Instagram", link: `https://www.instagram.com/${loja.instagram}/` },
  ].filter(Boolean);

  // Identificação exigida para lojas online (Decreto 7.962/2013)
  const identificacao = [
    loja.razaoSocial || loja.nome,
    loja.documento && `${loja.documento.replace(/\D/g, "").length > 11 ? "CNPJ" : "CPF"} ${loja.documento}`,
  ].filter(Boolean).join(" · ");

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
            {loja.email && (
              <li><a href={`mailto:${loja.email}`} className="menu-link">{loja.email}</a></li>
            )}
          </ul>
        </div>

        <div className="menu-coluna">
          <h2>Loja física</h2>
          <address>
            {loja.endereco}<br />
            {[loja.cidade, loja.uf].filter(Boolean).join(" – ")}{loja.cep && <> · CEP {loja.cep}</>}<br />
            {loja.horario && <>{loja.horario}<br /></>}
            {loja.telefone && <a href={`tel:+55${tel}`} className="menu-link">{loja.telefone}</a>}
          </address>
        </div>
      </div>

      <div className="rodape-legal">
        <p>{identificacao}</p>
        <p>© {new Date().getFullYear()} {loja.nome}. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
