<?php

namespace App\Controller;

use App\Entity\Review;
use App\Repository\ProductRepository;
use App\Repository\ReviewRepository;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[OA\Tag(name: 'Reviews')]
final class ReviewController extends AbstractController
{
    private const EXAMPLE = ['author' => 'Ana Popescu', 'rating' => 5,
        'comment' => 'Recomand!', 'productId' => 1];

    public function __construct(
        private EntityManagerInterface $em,
        private ReviewRepository $reviews,
        private ProductRepository $products,
        private ValidatorInterface $validator,
    ) {
    }

    #[Route('/api/reviews', methods: ['GET'])]
    public function list(): JsonResponse
    {
        $items = $this->reviews->findBy([], ['createdAt' => 'DESC']);
        return $this->json(array_map(fn (Review $r) => $r->toArray(), $items));
    }

    #[Route('/api/reviews/{id<\d+>}', methods: ['GET'])] // {id<\d+>}: doar cifre
    public function show(int $id): JsonResponse
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], 404);
        }
        return $this->json($review->toArray());
    }

    #[Route('/api/products/{id<\d+>}/reviews', methods: ['GET'])]
    public function byProduct(int $id): JsonResponse
    {
        $product = $this->products->find($id);
        if (!$product) {
            return $this->json(['error' => 'Produsul nu există.'], 404);
        }
        $items = $this->reviews->findBy(['product' => $product], ['createdAt' => 'DESC']);
        return $this->json(array_map(fn (Review $r) => $r->toArray(), $items));
    }

    // Exercițiul 2 (lab 08): numărul de recenzii și nota medie a unui produs
    #[Route('/api/products/{id<\d+>}/rating', methods: ['GET'])]
    public function rating(int $id): JsonResponse
    {
        $product = $this->products->find($id);
        if (!$product) {
            return $this->json(['error' => 'Produsul nu există.'], 404);
        }
        $items = $this->reviews->findBy(['product' => $product]);
        $count = count($items);
        $sum = array_sum(array_map(fn (Review $r) => $r->getRating(), $items));

        return $this->json([
            'productId' => $id,
            'count' => $count,
            'average' => $count > 0 ? round($sum / $count, 2) : null,
        ]);
    }

    #[Route('/api/reviews', methods: ['POST'])]
    #[OA\RequestBody(content: new OA\JsonContent(example: self::EXAMPLE))]
    public function create(Request $request): JsonResponse
    {
        $review = new Review();
        $errors = $this->fill($review, $request);
        if ($errors) {
            return $this->json(['errors' => $errors], 400);
        }
        $this->em->persist($review); // obiect nou, de salvat
        $this->em->flush();          // trimite INSERT la PostgreSQL
        return $this->json($review->toArray(), 201);
    }

    #[Route('/api/reviews/{id<\d+>}', methods: ['PUT'])]
    #[OA\RequestBody(content: new OA\JsonContent(example: self::EXAMPLE))]
    public function update(int $id, Request $request): JsonResponse
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], 404);
        }
        $errors = $this->fill($review, $request);
        if ($errors) {
            $this->em->refresh($review);
            return $this->json(['errors' => $errors], 400);
        }
        $this->em->flush();
        return $this->json($review->toArray());
    }

    // Exercițiul 3 (lab 08): modifică doar câmpurile prezente în JSON
    #[Route('/api/reviews/{id<\d+>}', methods: ['PATCH'])]
    #[OA\RequestBody(content: new OA\JsonContent(example: ['rating' => 3]))]
    public function patch(int $id, Request $request): JsonResponse
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], 404);
        }
        $errors = $this->fill($review, $request, partial: true);
        if ($errors) {
            $this->em->refresh($review);
            return $this->json(['errors' => $errors], 400);
        }
        $this->em->flush();
        return $this->json($review->toArray());
    }

    #[Route('/api/reviews/{id<\d+>}', methods: ['DELETE'])]
    public function delete(int $id): Response
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], 404);
        }
        $this->em->remove($review);
        $this->em->flush();
        return new Response(null, 204);
    }

    // Completează recenzia din JSON și o validează; întoarce erorile (câmp => mesaj).
    // La PATCH ($partial = true) se schimbă doar câmpurile trimise.
    private function fill(Review $review, Request $request, bool $partial = false): array
    {
        try {
            $data = $request->toArray();
        } catch (JsonException) {
            return ['body' => 'Corpul cererii trebuie să fie un obiect JSON valid.'];
        }

        if (!$partial || array_key_exists('author', $data)) {
            $review->setAuthor(is_string($data['author'] ?? null) ? trim($data['author']) : '');
        }
        if (!$partial || array_key_exists('rating', $data)) {
            $review->setRating(is_int($data['rating'] ?? null) ? $data['rating'] : 0); // 0 = invalid
        }
        if (!$partial || array_key_exists('comment', $data)) {
            $comment = is_string($data['comment'] ?? null) ? trim($data['comment']) : '';
            $review->setComment($comment === '' ? null : $comment);
        }
        if (!$partial || array_key_exists('productId', $data)) {
            $review->setProduct($this->products->find((int) ($data['productId'] ?? 0)));
        }

        $errors = [];
        foreach ($this->validator->validate($review) as $violation) {
            $errors[$violation->getPropertyPath()] ??= $violation->getMessage();
        }
        return $errors;
    }
}
