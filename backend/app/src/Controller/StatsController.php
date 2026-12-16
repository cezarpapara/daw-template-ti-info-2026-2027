<?php

namespace App\Controller;

use App\Entity\Review;
use App\Repository\CategoryRepository;
use App\Repository\ProductRepository;
use App\Repository\ReviewRepository;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/stats')]
#[OA\Tag(name: 'Statistici')]
final class StatsController extends AbstractController
{
    public function __construct(
        private ProductRepository $products,
        private CategoryRepository $categories,
        private ReviewRepository $reviews,
    ) {
    }

    #[Route('', name: 'api_stats', methods: ['GET'])]
    #[OA\Response(response: 200, description: 'Statistici agregate pentru dashboard')]
    public function index(): JsonResponse
    {
        $reviewStats = $this->reviews->getGlobalStats();
        $latestReviews = $this->reviews->findLatestWithProduct(3);

        return $this->json([
            'totalProducts' => $this->products->count([]),
            'totalCategories' => $this->categories->count([]),
            'totalReviews' => $reviewStats['totalReviews'],
            'averageRating' => $reviewStats['averageRating'],
            'topProduct' => $this->products->findTopRatedProduct(),
            'latestReviews' => array_map(
                static fn (Review $review) => $review->toArray(),
                $latestReviews
            ),
        ]);
    }
}