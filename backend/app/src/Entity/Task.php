<?php

namespace App\Entity;

use App\Repository\TaskRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

// Entitatea Task = tabela "task" (o sarcina dintr-un proiect)
#[ORM\Entity(repositoryClass: TaskRepository::class)]
class Task
{
    // Valorile permise pentru status (coloana "status")
    public const STATUS_TODO = 'todo';
    public const STATUS_IN_PROGRESS = 'in_progress';
    public const STATUS_DONE = 'done';
    public const STATUSES = [self::STATUS_TODO, self::STATUS_IN_PROGRESS, self::STATUS_DONE];

    // Valorile permise pentru prioritate (coloana "priority")
    public const PRIORITIES = ['low', 'medium', 'high'];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 150)]
    private ?string $title = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $description = null;

    #[ORM\Column(length: 20)]
    private string $status = self::STATUS_TODO;

    #[ORM\Column(length: 10)]
    private string $priority = 'medium';

    // Termenul limita (doar data, fara ora); poate lipsi
    #[ORM\Column(type: Types::DATE_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $dueDate = null;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    // Mai multe sarcini apartin unui proiect (relatie N - 1).
    // onDelete CASCADE: daca proiectul dispare din baza de date, dispar si sarcinile.
    #[ORM\ManyToOne(inversedBy: 'tasks')]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Project $project = null;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTitle(): ?string
    {
        return $this->title;
    }

    public function setTitle(string $title): static
    {
        $this->title = $title;

        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): static
    {
        $this->description = $description;

        return $this;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        $this->status = $status;

        return $this;
    }

    public function getPriority(): string
    {
        return $this->priority;
    }

    public function setPriority(string $priority): static
    {
        $this->priority = $priority;

        return $this;
    }

    public function getDueDate(): ?\DateTimeImmutable
    {
        return $this->dueDate;
    }

    public function setDueDate(?\DateTimeImmutable $dueDate): static
    {
        $this->dueDate = $dueDate;

        return $this;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getProject(): ?Project
    {
        return $this->project;
    }

    public function setProject(?Project $project): static
    {
        $this->project = $project;

        return $this;
    }

    // O sarcina este intarziata daca termenul a trecut si nu este finalizata
    public function isOverdue(): bool
    {
        return $this->dueDate !== null
            && $this->status !== self::STATUS_DONE
            && $this->dueDate < new \DateTimeImmutable('today');
    }

    // Datele trimise ca JSON catre frontend
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'priority' => $this->priority,
            'dueDate' => $this->dueDate?->format('Y-m-d'),
            'overdue' => $this->isOverdue(),
            'createdAt' => $this->createdAt->format('Y-m-d H:i:s'),
            'project' => [
                'id' => $this->project?->getId(),
                'name' => $this->project?->getName(),
            ],
        ];
    }
}
