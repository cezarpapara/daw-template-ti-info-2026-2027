<?php

namespace App\Repository;

use App\Entity\Category;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Category>
 */
class CategoryRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Category::class);
    }

    /**
     * Întoarce toate categoriile cu numărul lor de produse într-o singură interogare SQL.
     *
     * @return array<int, array{id: int, name: string, productCount: int}>
     */
    public function findAllWithProductCount(): array
    {
        $rows = $this->createQueryBuilder('c')
            ->select('c.id AS id', 'c.name AS name', 'COUNT(p.id) AS productCount')
            ->leftJoin('c.products', 'p')
            ->groupBy('c.id, c.name')
            ->orderBy('c.name', 'ASC')
            ->getQuery()
            ->getArrayResult();

        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'productCount' => (int) $row['productCount'],
        ], $rows);
    }
}