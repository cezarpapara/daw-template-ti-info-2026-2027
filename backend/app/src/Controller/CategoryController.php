<?php

namespace App\Controller;

use App\Entity\Category;
use App\Entity\Product;
use App\Repository\CategoryRepository;
use App\Repository\ProductRepository;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Exception\JsonException;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[Route('/api/categories')]
#[OA\Tag(name: 'Categorii')]
final class CategoryController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $em,
        private CategoryRepository $categories,
        private ProductRepository $products,
        private ValidatorInterface $validator,
    ) {
    }

    #[Route('', name: 'category_list', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Lista categoriilor cu numărul de produse')]
    public function list(): JsonResponse
    {
        return $this->json($this->categories->findAllWithProductCount());
    }

    #[Route('/{id<\d+>}', name: 'category_show', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Detaliile categoriei')]
    #[OA\Response(response: 404, description: 'Categoria nu există')]
    public function show(int $id): JsonResponse
    {
        $category = $this->categories->find($id);
        if ($category === null) {
            return $this->json(['error' => 'Categoria nu există.'], Response::HTTP_NOT_FOUND);
        }

        $productCount = $this->products->count(['category' => $category]);

        return $this->json($category->toArray($productCount));
    }

    #[Route('/{id<\d+>}/products', name: 'category_products', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Lista produselor din categorie')]
    #[OA\Response(response: 404, description: 'Categoria nu există')]
    public function products(int $id): JsonResponse
    {
        $category = $this->categories->find($id);
        if ($category === null) {
            return $this->json(['error' => 'Categoria nu există.'], Response::HTTP_NOT_FOUND);
        }

        $items = $this->products->findByCategory($category);

        return $this->json(array_map(static fn (Product $p) => $p->toArray(), $items));
    }

    #[Route('', name: 'category_create', methods: ['POST'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name'],
            properties: [new OA\Property(property: 'name', type: 'string', example: 'Jucării')]
        )
    )]
    #[OA\Response(response: 201, description: 'Categoria a fost creată')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    #[OA\Response(response: 409, description: 'Există deja o categorie cu acest nume')]
    public function create(Request $request): JsonResponse
    {
        $category = new Category();
        $errors = $this->fill($category, $request);
        if ($errors !== []) {
            return $this->validationErrorResponse($errors);
        }

        try {
            $this->em->persist($category);
            $this->em->flush();
        } catch (UniqueConstraintViolationException) {
            return $this->json(
                ['error' => 'Există deja o categorie cu acest nume.', 'errors' => ['name' => 'Există deja o categorie cu acest nume.']],
                Response::HTTP_CONFLICT
            );
        }

        return $this->json($category->toArray(0), Response::HTTP_CREATED);
    }

    #[Route('/{id<\d+>}', name: 'category_update', methods: ['PUT'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['name'],
            properties: [new OA\Property(property: 'name', type: 'string', example: 'Electrocasnice')]
        )
    )]
    #[OA\Response(response: 200, description: 'Categoria a fost actualizată')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    #[OA\Response(response: 404, description: 'Categoria nu există')]
    #[OA\Response(response: 409, description: 'Există deja o categorie cu acest nume')]
    public function update(int $id, Request $request): JsonResponse
    {
        $category = $this->categories->find($id);
        if ($category === null) {
            return $this->json(['error' => 'Categoria nu există.'], Response::HTTP_NOT_FOUND);
        }

        $errors = $this->fill($category, $request);
        if ($errors !== []) {
            return $this->validationErrorResponse($errors);
        }

        try {
            $this->em->flush();
        } catch (UniqueConstraintViolationException) {
            return $this->json(
                ['error' => 'Există deja o categorie cu acest nume.', 'errors' => ['name' => 'Există deja o categorie cu acest nume.']],
                Response::HTTP_CONFLICT
            );
        }

        $productCount = $this->products->count(['category' => $category]);

        return $this->json($category->toArray($productCount));
    }

    #[Route('/{id<\d+>}', name: 'category_delete', methods: ['DELETE'])]
    #[OA\Response(response: 204, description: 'Categoria a fost ștearsă')]
    #[OA\Response(response: 404, description: 'Categoria nu există')]
    #[OA\Response(response: 409, description: 'Categoria nu poate fi ștearsă deoarece are produse')]
    public function delete(int $id): Response
    {
        $category = $this->categories->find($id);
        if ($category === null) {
            return $this->json(['error' => 'Categoria nu există.'], Response::HTTP_NOT_FOUND);
        }

        $productCount = $this->products->count(['category' => $category]);
        if ($productCount > 0) {
            return $this->json(
                ['error' => sprintf('Nu poți șterge categoria deoarece conține %d produs(e).', $productCount)],
                Response::HTTP_CONFLICT
            );
        }

        $this->em->remove($category);
        $this->em->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    private function fill(Category $category, Request $request): array
    {
        try {
            $data = $request->toArray();
        } catch (JsonException) {
            return ['body' => 'Corpul cererii trebuie să fie un obiect JSON valid.'];
        }

        $name = is_string($data['name'] ?? null) ? trim($data['name']) : '';
        $category->setName($name);

        $errors = [];
        foreach ($this->validator->validate($category) as $violation) {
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