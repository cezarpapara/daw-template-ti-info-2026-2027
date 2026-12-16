<?php

namespace App\Controller;

use App\Entity\Product;
use App\Repository\CategoryRepository;
use App\Repository\ProductRepository;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/products')]
#[OA\Tag(name: 'Produse')]
final class ProductController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $em,
        private ProductRepository $products,
        private CategoryRepository $categories,
        private ValidatorInterface $validator,
    ) {
    }

    #[Route('', name: 'product_list', methods: ['GET'])]
    #[OA\Parameter(
        name: 'search',
        in: 'query',
        description: 'Caută text în numele sau descrierea produsului',
        schema: new OA\Schema(type: 'string')
    )]
    #[OA\Parameter(
        name: 'categoryId',
        in: 'query',
        description: 'Filtrează produsele după ID-ul categoriei',
        schema: new OA\Schema(type: 'integer')
    )]
    #[OA\Parameter(
        name: 'sort',
        in: 'query',
        description: 'Sortare: name_asc, name_desc, price_asc, price_desc, rating_desc',
        schema: new OA\Schema(
            type: 'string',
            enum: ['name_asc', 'name_desc', 'price_asc', 'price_desc', 'rating_desc']
        )
    )]
    #[OA\Response(response: 200, description: 'Lista produselor cu rating mediu')]
    public function list(Request $request): JsonResponse
    {
        $search = trim((string) $request->query->get('search', ''));
        $rawCategoryId = $request->query->get('categoryId');
        $categoryId = filter_var($rawCategoryId, FILTER_VALIDATE_INT);
        $sort = (string) $request->query->get('sort', 'name_asc');

        $items = $this->products->findFilteredWithRatings(
            $search,
            ($categoryId !== false && $categoryId > 0) ? $categoryId : null,
            $sort
        );

        return $this->json($items);
    }

    #[Route('/{id<\d+>}', name: 'product_show', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Produsul cerut împreună cu rating-ul mediu')]
    #[OA\Response(response: 404, description: 'Produsul nu există')]
    public function show(int $id): JsonResponse
    {
        $product = $this->products->findOneWithRating($id);
        if ($product === null) {
            return $this->json(['error' => 'Produsul nu există.'], Response::HTTP_NOT_FOUND);
        }

        return $this->json($product);
    }

    #[Route('', name: 'product_create', methods: ['POST'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name', 'price', 'categoryId'],
            properties: [
                new OA\Property(property: 'name', type: 'string', example: 'Mouse wireless'),
                new OA\Property(property: 'description', type: 'string', example: 'Mouse optic, 1600 DPI'),
                new OA\Property(property: 'price', type: 'string', example: '59.90'),
                new OA\Property(property: 'categoryId', type: 'integer', example: 1),
            ]
        )
    )]
    #[OA\Response(response: 201, description: 'Produsul a fost creat')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    public function create(Request $request): JsonResponse
    {
        $product = new Product();
        $errors = $this->fill($product, $request);
        if ($errors !== []) {
            return $this->validationErrorResponse($errors);
        }

        $this->em->persist($product);
        $this->em->flush();

        return $this->json($product->toArray(), Response::HTTP_CREATED);
    }

    #[Route('/{id<\d+>}', name: 'product_update', methods: ['PUT'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name', 'price', 'categoryId'],
            properties: [
                new OA\Property(property: 'name', type: 'string', example: 'Mouse wireless Pro'),
                new OA\Property(property: 'description', type: 'string', example: 'Mouse optic, 3200 DPI'),
                new OA\Property(property: 'price', type: 'string', example: '79.90'),
                new OA\Property(property: 'categoryId', type: 'integer', example: 1),
            ]
        )
    )]
    #[OA\Response(response: 200, description: 'Produsul a fost actualizat')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    #[OA\Response(response: 404, description: 'Produsul nu există')]
    public function update(int $id, Request $request): JsonResponse
    {
        $product = $this->products->findOneWithCategory($id);
        if ($product === null) {
            return $this->json(['error' => 'Produsul nu există.'], Response::HTTP_NOT_FOUND);
        }

        $errors = $this->fill($product, $request);
        if ($errors !== []) {
            return $this->validationErrorResponse($errors);
        }

        $this->em->flush();

        return $this->json($this->products->findOneWithRating($id));
    }

    #[Route('/{id<\d+>}', name: 'product_delete', methods: ['DELETE'])]
    #[OA\Response(response: 204, description: 'Produsul a fost șters')]
    #[OA\Response(response: 404, description: 'Produsul nu există')]
    public function delete(int $id): Response
    {
        $product = $this->products->find($id);
        if ($product === null) {
            return $this->json(['error' => 'Produsul nu există.'], Response::HTTP_NOT_FOUND);
        }

        $this->em->remove($product);
        $this->em->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    private function fill(Product $product, Request $request): array
    {
        try {
            $data = $request->toArray();
        } catch (JsonException) {
            return ['body' => 'Corpul cererii trebuie să fie un obiect JSON valid.'];
        }

        $errors = [];

        $name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
        $description = is_string($data['description'] ?? null) ? trim($data['description']) : '';

        $rawPrice = $data['price'] ?? null;
        if ($rawPrice === null || $rawPrice === '') {
            $product->setPrice(null);
        } elseif (!is_numeric($rawPrice)) {
            $product->setPrice(null);
            $errors['price'] = 'Prețul trebuie să fie un număr valid.';
        } else {
            $numericPrice = (float) $rawPrice;
            if ($numericPrice < 0 || $numericPrice > 99999999.99) {
                $product->setPrice((string) $rawPrice);
            } else {
                $product->setPrice(number_format($numericPrice, 2, '.', ''));
            }
        }

        $categoryId = filter_var($data['categoryId'] ?? null, FILTER_VALIDATE_INT);
        $category = ($categoryId !== false && $categoryId > 0)
            ? $this->categories->find($categoryId)
            : null;

        $product
            ->setName($name)
            ->setDescription($description === '' ? null : $description)
            ->setCategory($category);

        foreach ($this->validator->validate($product) as $violation) {
            $field = $violation->getPropertyPath();
            $errors[$field] ??= $violation->getMessage();
        }

        return $errors;
    }

    private function validationErrorResponse(array $errors): JsonResponse
    {
        return $this->json([
            'error' => implode(' ', $errors),
            'errors' => $errors,
        ], Response::HTTP_BAD_REQUEST);
    }
}