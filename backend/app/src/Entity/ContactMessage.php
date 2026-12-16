<?php

namespace App\Entity;

use App\Repository\ContactMessageRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ContactMessageRepository::class)]
class ContactMessage
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 100)]
    #[Assert\NotBlank(message: 'Numele este obligatoriu.')]
    #[Assert\Length(
        min: 3,
        max: 100,
        minMessage: 'Numele trebuie să aibă cel puțin {{ limit }} caractere.',
        maxMessage: 'Numele poate avea cel mult {{ limit }} caractere.'
    )]
    private ?string $name = null;

    #[ORM\Column(length: 180)]
    #[Assert\NotBlank(message: 'Adresa de e-mail este obligatorie.')]
    #[Assert\Email(message: 'Introduceți o adresă de e-mail validă.')]
    #[Assert\Length(max: 180, maxMessage: 'E-mailul poate avea cel mult {{ limit }} caractere.')]
    private ?string $email = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Assert\NotBlank(message: 'Mesajul este obligatoriu.')]
    #[Assert\Length(
        min: 10,
        max: 2000,
        minMessage: 'Mesajul trebuie să aibă cel puțin {{ limit }} caractere.',
        maxMessage: 'Mesajul poate avea cel mult {{ limit }} caractere.'
    )]
    private ?string $message = null;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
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

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = $email;

        return $this;
    }

    public function getMessage(): ?string
    {
        return $this->message;
    }

    public function setMessage(string $message): static
    {
        $this->message = $message;

        return $this;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'message' => $this->message,
            'createdAt' => $this->createdAt->format('Y-m-d H:i'),
        ];
    }
}