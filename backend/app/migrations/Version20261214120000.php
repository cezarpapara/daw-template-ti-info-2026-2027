<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Migrare scrisa de mana: adauga date de exemplu, ca aplicatia sa nu fie goala la prima pornire.
 * Termenele sunt calculate fata de ziua curenta (CURRENT_DATE + n), ca sa existe mereu
 * sarcini intarziate, sarcini pentru azi si sarcini viitoare.
 */
final class Version20261214120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Date de exemplu: proiecte si sarcini';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("INSERT INTO project (name, description, created_at) VALUES
            ('Proiect Programare Web', 'Aplicatia full-stack pentru examen: React + Symfony + PostgreSQL', NOW()),
            ('Licenta', 'Documentare, implementare si redactarea lucrarii de licenta', NOW()),
            ('Personal', 'Treburi de zi cu zi', NOW())
        ");

        $this->addSql("INSERT INTO task (title, description, status, priority, due_date, created_at, project_id) VALUES
            ('Porneste template-ul cu Docker', 'docker compose up pentru backend si frontend', 'done', 'high', CURRENT_DATE - 10, NOW(), (SELECT id FROM project WHERE name = 'Proiect Programare Web')),
            ('Creeaza entitatile Project si Task', 'Entitati Doctrine + migrare', 'done', 'high', CURRENT_DATE - 6, NOW(), (SELECT id FROM project WHERE name = 'Proiect Programare Web')),
            ('Design responsive', 'Media queries pentru telefon, tableta si desktop', 'in_progress', 'medium', CURRENT_DATE + 2, NOW(), (SELECT id FROM project WHERE name = 'Proiect Programare Web')),
            ('Verifica accesibilitatea', 'Navigare doar cu tastatura, contrast, etichete pentru campuri', 'todo', 'high', CURRENT_DATE + 5, NOW(), (SELECT id FROM project WHERE name = 'Proiect Programare Web')),
            ('Pregateste prezentarea pentru examen', NULL, 'todo', 'medium', CURRENT_DATE + 20, NOW(), (SELECT id FROM project WHERE name = 'Proiect Programare Web')),
            ('Alege tema lucrarii', NULL, 'done', 'high', CURRENT_DATE - 30, NOW(), (SELECT id FROM project WHERE name = 'Licenta')),
            ('Citeste bibliografia', 'Minim 15 surse', 'in_progress', 'medium', CURRENT_DATE - 2, NOW(), (SELECT id FROM project WHERE name = 'Licenta')),
            ('Scrie capitolul 1', 'Introducere si motivatie', 'todo', 'medium', CURRENT_DATE + 14, NOW(), (SELECT id FROM project WHERE name = 'Licenta')),
            ('Plateste factura la internet', NULL, 'todo', 'high', CURRENT_DATE, NOW(), (SELECT id FROM project WHERE name = 'Personal')),
            ('Programare la dentist', NULL, 'todo', 'low', CURRENT_DATE + 9, NOW(), (SELECT id FROM project WHERE name = 'Personal')),
            ('Cumpara cadouri de sarbatori', 'Lista in telefon', 'todo', 'low', NULL, NOW(), (SELECT id FROM project WHERE name = 'Personal'))
        ");
    }

    public function down(Schema $schema): void
    {
        // stergem proiectele; sarcinile lor dispar automat (ON DELETE CASCADE)
        $this->addSql("DELETE FROM project WHERE name IN ('Proiect Programare Web', 'Licenta', 'Personal')");
    }
}
