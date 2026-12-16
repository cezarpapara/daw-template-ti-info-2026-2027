<?php

namespace App\Repository;

use App\Entity\Review;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Review>
 */
class ReviewRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Review::class);
    }

    /**
     * Toate recenziile împreună cu produsul asociat (evită interogările N+1).
     *
     * @return Review[]
     */
    public function findAllWithProduct(): array
    {
        return $this->createQueryBuilder('r')
            ->addSelect('p')
            ->join('r.product', 'p')
            ->orderBy('r.createdAt', 'DESC')
            ->addOrderBy('r.id', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Ultimele N recenzii împreună cu produsul lor (pentru dashboard).
     *
     * @return Review[]
     */
    public function findLatestWithProduct(int $limit = 3): array
    {
        return $this->createQueryBuilder('r')
            ->addSelect('p')
            ->join('r.product', 'p')
            ->orderBy('r.createdAt', 'DESC')
            ->addOrderBy('r.id', 'DESC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }

    /**
     * Total recenzii și rating mediu global, calculate direct în SQL.
     *
     * @return array{totalReviews: int, averageRating: ?float}
     */
    public function getGlobalStats(): array
    {
        $row = $this->createQueryBuilder('r')
            ->select('COUNT(r.id) AS totalReviews', 'AVG(r.rating) AS averageRating')
            ->getQuery()
            ->getSingleResult();

        return [
            'totalReviews' => (int) $row['totalReviews'],
            'averageRating' => $row['averageRating'] !== null ? round((float) $row['averageRating'], 1) : null,
        ];
    }
}