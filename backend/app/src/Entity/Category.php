<?php

namespace App\Entity;

use App\Repository\CategoryRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: CategoryRepository::class)]
#[UniqueEntity(fields: ['name'], message: 'Există deja o categorie cu acest nume.')]
class Category
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 100, unique: true)]
    #[Assert\NotBlank(message: 'Numele categoriei este obligatoriu.')]
    #[Assert\Length(
        min: 2,
        max: 100,
        minMessage: 'Numele categoriei trebuie să aibă cel puțin {{ limit }} caractere.',
        maxMessage: 'Numele categoriei poate avea cel mult {{ limit }} caractere.'
    )]
    private ?string $name = null;

    /**
     * O categorie are mai multe produse (relatie 1 - N)
     *
     * @var Collection<int, Product>
     */
    #[ORM\OneToMany(targetEntity: Product::class, mappedBy: 'category')]
    private Collection $products;

    public function __construct()
    {
        $this->products = new ArrayCollection();
    }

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
        $this->name = $name;

        return $this;
    }

    /**
     * @return Collection<int, Product>
     */
    public function getProducts(): Collection
    {
        return $this->products;
    }

    public function toArray(?int $productCount = null): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'productCount' => $productCount ?? $this->products->count(),
        ];
    }
}