import Card from '../components/Card';

const sections = [
  {
    id: 1,
    title: 'Backend',
    badge: 'Symfony 8',
    text: 'API REST JSON construit cu Symfony 8, PHP 8.5, validare pe entități, Doctrine ORM și documentație OpenAPI (Swagger).',
    image: '/symfony.png',
    imageAlt: 'Symfony logo',
  },
  {
    id: 2,
    title: 'Frontend',
    badge: 'React 19',
    text: 'Interfață SPA rapidă construită cu React 19, Vite și React Router, cu filtrare dinamică și feedback instant.',
    image: '/react.png',
    imageAlt: 'React logo',
  },
  {
    id: 3,
    title: 'Baza de date',
    badge: 'PostgreSQL 18',
    text: 'Stocare relațională cu migrări Doctrine, constrângeri de unicitate, chei străine și agregări SQL performante.',
    image: '/postgresql.png',
    imageAlt: 'PostgreSQL logo',
  },
];

const features = [
  {
    title: 'Dashboard & Statistici SQL',
    text: 'Calcul live pentru totaluri, rating mediu global, cel mai bine cotat produs și ultimele recenzii.',
  },
  {
    title: 'Căutare & Sortare pe server',
    text: 'Filtrare după nume, descriere și categorie, plus sortare după preț sau rating direct în PostgreSQL.',
  },
  {
    title: 'Validare & Integritate',
    text: 'Constrângeri unice pe categorii, protecție 409 Conflict la ștergere și validare uniformă pe toate resursele.',
  },
  {
    title: 'Recenzii & Contact',
    text: 'Sistem complet de recenzii cu recalculare automată a mediei și formular de contact conectat la API.',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="card about-hero">
        <h1>Despre proiect</h1>
        <p>
          Aplicație web full-stack dezvoltată pentru disciplina Dezvoltarea
          Aplicațiilor Web (DAW), containerizată complet cu Docker și structurată
          pe o arhitectură separată Backend API + Frontend SPA.
        </p>
      </section>

      <div className="info-card-grid">
        {sections.map((section) => (
          <Card
            key={section.id}
            title={section.title}
            badge={section.badge}
            text={section.text}
            image={section.image}
            imageAlt={section.imageAlt}
          />
        ))}
      </div>

      <section className="card">
        <h2>Funcționalități principale</h2>
        <div className="features-grid">
          {features.map((item) => (
            <div key={item.title} className="feature-tile">
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}