import { useState } from "react";
import Card from "../components/Card";

const sections = [
  {
    id: 1,
    title: "Backend",
    text: "Symfony 8 și PHP 8.5 expun un API JSON.",
    image: "/echipa.jpg",
  },
  {
    id: 2,
    title: "Frontend",
    text: "React 19 afișează datele primite de la API.",
  },
  { id: 3, title: "Baza de date", text: "PostgreSQL 18 păstrează datele." },
];

export default function AboutPage() {
  const [count, setCount] = useState(0);

  return (
    <section>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Tehnologii</span>
          <h1>Despre proiect</h1>
          <p className="subtitle">Arhitectura aplicației și instrumentele folosite.</p>
        </div>
      </div>
      <div className="info-card-grid">
        {sections.map((section) => (
          <Card
            key={section.id}
            title={section.title}
            text={section.text}
            image={section.image}
            imageAlt={section.imageAlt}
          >
            {section.id === 2 && (
              <div>
                <button
                  type="button"
                  onClick={() => setCount((prev) => prev + 1)}
                >
                  Contor: {count}
                </button>
                <button type="button" onClick={() => setCount(0)}>
                  Resetează
                </button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
