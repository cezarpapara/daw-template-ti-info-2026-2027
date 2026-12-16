<?php
// Entitatea Review = clasa PHP care corespunde tabelei "review" din PostgreSQL.

namespace App\Entity;                // "adresa" clasei în proiect

use App\Repository\ReviewRepository; // clasa care citește recenzii din baza de date (generată automat)
use Doctrine\DBAL\Types\Types;       // constante pentru tipuri de coloane (ex. Types::TEXT)
use Doctrine\ORM\Mapping as ORM;     // "ORM" = prescurtare pentru atributele Doctrine (#[ORM\...])

// Atribut Doctrine: clasa asta este o entitate (= o tabelă), iar repository-ul ei este ReviewRepository.
#[ORM\Entity(repositoryClass: ReviewRepository::class)]
class Review
{
    // Cheia primară: număr unic pentru fiecare recenzie.
    #[ORM\Id]                         // coloana de mai jos este cheia primară
    #[ORM\GeneratedValue]             // valoarea o numără baza de date singură (1, 2, 3...)
    #[ORM\Column]                     // proprietatea devine coloană în tabelă
    private ?int $id = null;          // ?int = întreg sau null; private = vizibilă doar în clasă; null până la salvare

    #[ORM\Column(length: 100)]        // coloană text, cel mult 100 de caractere (VARCHAR(100))
    private ?string $author = null;

    #[ORM\Column]                     // coloană de numere întregi
    private ?int $rating = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)] // text lung; nullable: true = poate lipsi (comentariul e opțional)
    private ?string $comment = null;

    #[ORM\Column]                     // coloană cu data și ora (devine created_at în tabelă)
    private ?\DateTimeImmutable $createdAt = null;

    // Relația ManyToOne: multe recenzii -> un produs.
    // Doctrine creează coloana product_id (cheia străină) în tabela review.
    #[ORM\ManyToOne]
    // nullable: false = orice recenzie TREBUIE să aibă un produs;
    // onDelete: 'CASCADE' = dacă ștergi produsul, i se șterg automat și recenziile.
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Product $product = null;

    // Constructorul rulează când creezi un obiect nou (new Review()): pune data curentă.
    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable(); // $this = obiectul curent
    }

    // Getter-e: metode care CITESC proprietățile private (din exterior nu le poți atinge direct).
    public function getId(): ?int { return $this->id; }
    public function getAuthor(): ?string { return $this->author; }
    public function getRating(): ?int { return $this->rating; }
    public function getComment(): ?string { return $this->comment; }
    public function getCreatedAt(): ?\DateTimeImmutable { return $this->createdAt; }
    public function getProduct(): ?Product { return $this->product; }

    // Setter-e: metode care MODIFICĂ proprietățile.
    // Întorc $this ("static"), ca să poți înlănțui apelurile: $r->setAuthor(..)->setRating(..)
    public function setAuthor(string $author): static
    {
        $this->author = $author;
        return $this;
    }

    public function setRating(int $rating): static
    {
        $this->rating = $rating;
        return $this;
    }

    public function setComment(?string $comment): static // ?string = acceptă și null
    {
        $this->comment = $comment;
        return $this;
    }

    public function setProduct(?Product $product): static
    {
        $this->product = $product;
        return $this;
    }

    // Transformă recenzia într-un tablou, ca să o putem trimite ca JSON.
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'author' => $this->author,
            'rating' => $this->rating,
            'comment' => $this->comment,
            // ?-> = "dacă obiectul nu e null, apelează metoda; altfel întoarce null"
            'createdAt' => $this->createdAt?->format('Y-m-d H:i'),
            'productId' => $this->product?->getId(),
            'productName' => $this->product?->getName(),
        ];
    }
}