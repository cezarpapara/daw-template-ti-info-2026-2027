<?php

namespace App\Entity;

use App\Repository\ProductRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ProductRepository::class)]
class Product
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 150)]
    #[Assert\NotBlank(message: 'Numele produsului este obligatoriu.')]
    #[Assert\Length(
        min: 2,
        max: 150,
        minMessage: 'Numele produsului trebuie să aibă cel puțin {{ limit }} caractere.',
        maxMessage: 'Numele produsului poate avea cel mult {{ limit }} caractere.'
    )]
    private ?string $name = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Assert\Length(
        max: 2000,
        maxMessage: 'Descrierea poate avea cel mult {{ limit }} caractere.'
    )]
    private ?string $description = null;

    // Pretul se pastreaza ca DECIMAL(10,2); in PHP este un string (ex: "49.99")
    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    #[Assert\NotNull(message: 'Prețul produsului este obligatoriu.')]
    #[Assert\GreaterThanOrEqual(
        value: 0,
        message: 'Prețul trebuie să fie un număr pozitiv.'
    )]
    #[Assert\LessThanOrEqual(
        value: 99999999.99,
        message: 'Prețul depășește valoarea maximă permisă.'
    )]
    private ?string $price = null;

    // Mai multe produse apartin unei categorii (relatie N - 1)
    #[ORM\ManyToOne(inversedBy: 'products')]
    #[ORM\JoinColumn(nullable: false)]
    #[Assert\NotNull(message: 'Categoria aleasă nu există.')]
    private ?Category $category = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name =$name;

        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): static
    {
        $this->description =$description;

        return $this;
    }

    public function getPrice(): ?string
    {
        return $this->price;
    }

    public function setPrice(?string $price): static
    {
        $this->price =$price;

        return $this;
    }

    public function getCategory(): ?Category
    {
        return $this->category;
    }

    public function setCategory(?Category $category): static
    {
        $this->category =$category;

        return $this;
    }

    public function toArray(?float $averageRating = null, int$reviewCount = 0): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'price' => $this->price,
            'category' => [
                'id' => $this->category?->getId(),
                'name' => $this->category?->getName(),
            ],
            'averageRating' => $averageRating !== null ? round($averageRating, 1) : null,
            'reviewCount' => $reviewCount,
        ];
    }
}