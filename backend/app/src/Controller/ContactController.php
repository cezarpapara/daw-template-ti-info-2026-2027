<?php

namespace App\Controller;

use App\Entity\ContactMessage;
use App\Repository\ContactMessageRepository;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/contact')]
#[OA\Tag(name: 'Contact')]
final class ContactController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $em,
        private ContactMessageRepository $messages,
        private ValidatorInterface $validator,
    ) {
    }

    #[Route('', name: 'contact_list', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Lista mesajelor de contact primite')]
    public function list(): JsonResponse
    {
        $items = $this->messages->findBy([], ['createdAt' => 'DESC']);

        return $this->json(array_map(static fn (ContactMessage $m) => $m->toArray(), $items));
    }

    #[Route('', name: 'contact_create', methods: ['POST'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name', 'email', 'message'],
            properties: [
                new OA\Property(property: 'name', type: 'string', example: 'Ion Popescu'),
                new OA\Property(property: 'email', type: 'string', example: 'ion@exemplu.ro'),
                new OA\Property(property: 'message', type: 'string', example: 'Aș dori mai multe detalii despre livrare.'),
            ]
        )
    )]
    #[OA\Response(response: 201, description: 'Mesajul a fost salvat')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    public function create(Request $request): JsonResponse
    {
        try {
            $data = $request->toArray();
        } catch (JsonException) {
            return $this->json(
                ['error' => 'Corpul cererii trebuie să fie un obiect JSON valid.'],
                Response::HTTP_BAD_REQUEST
            );
        }

        $contact = (new ContactMessage())
            ->setName(is_string($data['name'] ?? null) ? trim($data['name']) : '')
            ->setEmail(is_string($data['email'] ?? null) ? trim($data['email']) : '')
            ->setMessage(is_string($data['message'] ?? null) ? trim($data['message']) : '');

        $errors = [];
        foreach ($this->validator->validate($contact) as $violation) {
            $field = $violation->getPropertyPath();
            $errors[$field] ??= $violation->getMessage();
        }

        if ($errors !== []) {
            return $this->json([
                'error' => implode(' ', $errors),
                'errors' => $errors,
            ], Response::HTTP_BAD_REQUEST);
        }

        $this->em->persist($contact);
        $this->em->flush();

        return $this->json($contact->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{id<\d+>}', name: 'contact_delete', methods: ['DELETE'])]
    #[OA\Response(response: 204, description: 'Mesajul a fost șters')]
    #[OA\Response(response: 404, description: 'Mesajul nu există')]
    public function delete(int $id): Response
    {
        $contact = $this->messages->find($id);
        if ($contact === null) {
            return $this->json(['error' => 'Mesajul nu există.'], Response::HTTP_NOT_FOUND);
        }

        $this->em->remove($contact);
        $this->em->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }
}