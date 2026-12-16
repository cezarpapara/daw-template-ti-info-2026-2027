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
    private const EXAMPLE = [
        'author' => 'Ana Popescu',
        'rating' => 5,
        'comment' => 'Recomand!',
        'productId' => 1,
    ];

    public function __construct(
        private EntityManagerInterface $em,
        private ReviewRepository $reviews,
        private ProductRepository $products,
        private ValidatorInterface $validator,
    ) {
    }

    #[Route('/api/reviews', name: 'review_list', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Lista tuturor recenziilor')]
    public function list(): JsonResponse
    {
        $items = $this->reviews->findAllWithProduct();

        return $this->json(array_map(static fn (Review $r) => $r->toArray(), $items));
    }

    #[Route('/api/reviews/{id<\d+>}', name: 'review_show', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Recenzia cerută')]
    #[OA\Response(response: 404, description: 'Recenzia nu există')]
    public function show(int $id): JsonResponse
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], Response::HTTP_NOT_FOUND);
        }

        return $this->json($review->toArray());
    }

    #[Route('/api/products/{id<\d+>}/reviews', name: 'product_reviews', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Recenziile unui produs')]
    #[OA\Response(response: 404, description: 'Produsul nu există')]
    public function byProduct(int $id): JsonResponse
    {
        $product = $this->products->find($id);
        if (!$product) {
            return $this->json(['error' => 'Produsul nu există.'], Response::HTTP_NOT_FOUND);
        }

        $items = $this->reviews->findBy(['product' => $product], ['createdAt' => 'DESC']);

        return $this->json(array_map(static fn (Review $r) => $r->toArray(), $items));
    }

    #[Route('/api/reviews', name: 'review_create', methods: ['POST'])]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(example: self::EXAMPLE))]
    #[OA\Response(response: 201, description: 'Recenzia a fost creată')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    public function create(Request $request): JsonResponse
    {
        $review = new Review();
        $errors = $this->fill($review, $request);
        if ($errors !== []) {
            return $this->json([
                'error' => implode(' ', $errors),
                'errors' => $errors,
            ], Response::HTTP_BAD_REQUEST);
        }

        $this->em->persist($review);
        $this->em->flush();

        return $this->json($review->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/api/reviews/{id<\d+>}', name: 'review_update', methods: ['PUT'])]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(example: self::EXAMPLE))]
    #[OA\Response(response: 200, description: 'Recenzia a fost actualizată')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    #[OA\Response(response: 404, description: 'Recenzia nu există')]
    public function update(int $id, Request $request): JsonResponse
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], Response::HTTP_NOT_FOUND);
        }

        $errors = $this->fill($review, $request);
        if ($errors !== []) {
            return $this->json([
                'error' => implode(' ', $errors),
                'errors' => $errors,
            ], Response::HTTP_BAD_REQUEST);
        }

        $this->em->flush();

        return $this->json($review->toArray());
    }

    #[Route('/api/reviews/{id<\d+>}', name: 'review_delete', methods: ['DELETE'])]
    #[OA\Response(response: 204, description: 'Recenzia a fost ștearsă')]
    #[OA\Response(response: 404, description: 'Recenzia nu există')]
    public function delete(int $id): Response
    {
        $review = $this->reviews->find($id);
        if (!$review) {
            return $this->json(['error' => 'Recenzia nu există.'], Response::HTTP_NOT_FOUND);
        }

        $this->em->remove($review);
        $this->em->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    private function fill(Review $review, Request $request): array
    {
        try {
            $data = $request->toArray();
        } catch (JsonException) {
            return ['body' => 'Corpul cererii trebuie să fie un obiect JSON valid.'];
        }

        $author = is_string($data['author'] ?? null) ? trim($data['author']) : '';
        $comment = is_string($data['comment'] ?? null) ? trim($data['comment']) : '';
        $rating = is_int($data['rating'] ?? null) ? $data['rating'] : 0;

        $productId = filter_var($data['productId'] ?? null, FILTER_VALIDATE_INT);
        $product = ($productId !== false && $productId > 0)
            ? $this->products->find($productId)
            : null;

        $review
            ->setAuthor($author)
            ->setRating($rating)
            ->setComment($comment === '' ? null : $comment)
            ->setProduct($product);

        $errors = [];
        foreach ($this->validator->validate($review) as $violation) {
            $field = $violation->getPropertyPath();
            $errors[$field] ??= $violation->getMessage();
        }

        return $errors;
    }
}