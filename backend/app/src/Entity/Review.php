<?php
// Entitatea Review = clasa PHP care corespunde tabelei "review" din PostgreSQL.

namespace App\Entity;                // "adresa" clasei în proiect

use App\Repository\ReviewRepository; // clasa care citește recenzii din baza de date (generată automat)
use Doctrine\DBAL\Types\Types;       // constante pentru tipuri de coloane (ex. Types::TEXT)
use Doctrine\ORM\Mapping as ORM;     // "ORM" = prescurtare pentru atributele Doctrine (#[ORM\...])
use Symfony\Component\Validator\Constraints as Assert; // "Assert" = regulile de validare (#[Assert\...])
// Atribut Doctrine: clasa asta este o entitate (= o tabelă), iar repository-ul ei este ReviewRepository.
#[ORM\Entity(repositoryClass: ReviewRepository::class)]
class Review
{
    // Cheia primară: număr unic pentru fiecare recenzie.
    #[ORM\Id]                         // coloana de mai jos este cheia primară
    #[ORM\GeneratedValue]             // valoarea o numără baza de date singură (1, 2, 3...)
    #[ORM\Column]                     // proprietatea devine coloană în tabelă
    private ?int $id = null;          // ?int = întreg sau null; private = vizibilă doar în clasă; null până la salvare

        #[ORM\Column(length: 100)]                  // coloană text, cel mult 100 de caractere
    #[Assert\NotBlank(message: 'Autorul este obligatoriu.')] // nu are voie să fie gol
    // (ex. 1) min: 2 = cel puțin 2 caractere; {{ limit }} se înlocuiește cu numărul din regulă
    #[Assert\Length(
        min: 2,
        max: 100,
        minMessage: 'Autorul trebuie să aibă cel puțin {{ limit }} caractere.',
        maxMessage: 'Cel mult {{ limit }} caractere.',
    )]
    private ?string $author = null;

    #[ORM\Column]                               // coloană de numere întregi
    // Range = valoarea trebuie să fie între min și max
    #[Assert\Range(min: 1, max: 5, notInRangeMessage: 'Nota trebuie să fie între {{ min }} și {{ max }}.')]
    private ?int $rating = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)] // text lung, poate lipsi
    #[Assert\Length(max: 1000, maxMessage: 'Comentariul are cel mult {{ limit }} caractere.')]
    // (★ ex. 3) Regex cu match: false = comentariul NU are voie să conțină "spam" (/i = litere mari sau mici)
    #[Assert\Regex(pattern: '/spam/i', match: false, message: 'Comentariul nu poate conține cuvântul „spam”.')]
    private ?string $comment = null;

    #[ORM\Column]                               // data și ora creării
    private ?\DateTimeImmutable $createdAt = null;

    // Relația ManyToOne: multe recenzii -> un produs (coloana product_id)
    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    // NotNull = produsul trebuie să existe (în fill() punem find(...), care dă null dacă id-ul nu există)
    #[Assert\NotNull(message: 'Produsul indicat nu există.')]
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