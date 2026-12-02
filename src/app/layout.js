import { Cinzel, Cormorant_Garamond } from "next/font/google";
import PecaTabuleiro3D from "../components/PecaTabuleiro3D";
import { AuthProvider } from "../contexts/AuthContext";
import LayoutPadrao from "../layouts/LayoutPadrao";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-titulo",
  subsets: ["latin"],

});

const cormorant= Cormorant_Garamond({
  variable: "--font-texto",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "Aluguel de Jogos | UFCI - RJ",
  description: "Sistema de aluguel de jogos de tabuleiro da UFCI - RJ.",
};

export default function RootLayout({ children }) {
  return (
    <html 
      lang="pt-BR" 
      className={`${cinzel.variable} ${cormorant.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <PecaTabuleiro3D />
        <AuthProvider>
          <LayoutPadrao>{children}</LayoutPadrao>
        </AuthProvider>
      </body>
    </html>
  );
}
