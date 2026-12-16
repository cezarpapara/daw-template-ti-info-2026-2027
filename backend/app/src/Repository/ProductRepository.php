<?php

namespace App\Repository;

use App\Entity\Category;
use App\Entity\Product;
use App\Entity\Review;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Product>
 */
class ProductRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Product::class);
    }

    /**
     * Toate produsele, ordonate după nume, împreună cu categoria lor.
     *
     * @return Product[]
     */
    public function findAllWithCategory(): array
    {
        return $this->createQueryBuilder('p')
            ->addSelect('c')
            ->join('p.category', 'c')
            ->orderBy('p.name', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Căutare, filtrare după categorie, sortare (inclusiv după rating) + media recenziilor într-un singur query SQL.
     *
     * @return array<int, array<string, mixed>>
     */
    public function findFilteredWithRatings(
        string $search = '',
        ?int $categoryId = null,
        string $sort = 'name_asc',
    ): array {
        $qb =$this->createQueryBuilder('p')
            ->addSelect('c')
            ->addSelect('AVG(r.rating) AS averageRating')
            ->addSelect('COUNT(r.id) AS reviewCount')
            ->addSelect('COALESCE(AVG(r.rating), 0) AS HIDDEN avgRatingSort')
            ->join('p.category', 'c')
            ->leftJoin(Review::class, 'r', 'WITH', 'r.product = p')
            ->groupBy('p.id, c.id');

        if ($search !== '') {$qb->andWhere('LOWER(p.name) LIKE :search OR LOWER(p.description) LIKE :search')
                ->setParameter('search', '%'.mb_strtolower($search).'%');
        }

        if ($categoryId !== null) {$qb->andWhere('c.id = :categoryId')
                ->setParameter('categoryId', $categoryId);
        }

        match ($sort) {
            'name_desc' => $qb->orderBy('p.name', 'DESC'),
            'price_asc' => $qb->orderBy('p.price', 'ASC')->addOrderBy('p.name', 'ASC'),
            'price_desc' => $qb->orderBy('p.price', 'DESC')->addOrderBy('p.name', 'ASC'),
            'rating_desc' => $qb
                ->orderBy('avgRatingSort', 'DESC')
                ->addOrderBy('reviewCount', 'DESC')
                ->addOrderBy('p.name', 'ASC'),
            default => $qb->orderBy('p.name', 'ASC'),
        };

        $rows =$qb->getQuery()->getResult();

        return array_map(static function (array $row): array {
            /** @var Product $product */$product = $row[0];$avg = $row['averageRating'] !== null ? (float) $row['averageRating'] : null;

            return $product->toArray($avg, (int)$row['reviewCount']);
        }, $rows);
    }

    /**
     * Un singur produs împreună cu categoria lui (obiect Doctrine, folosit la update).
     */
    public function findOneWithCategory(int $id): ?Product
    {
        return $this->createQueryBuilder('p')
            ->addSelect('c')
            ->join('p.category', 'c')
            ->andWhere('p.id = :id')
            ->setParameter('id', $id)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Un singur produs formatat ca array, incluzând media și numărul de recenzii.
     *
     * @return array<string, mixed>|null
     */
    public function findOneWithRating(int $id): ?array
    {
        $row =$this->createQueryBuilder('p')
            ->addSelect('c')
            ->addSelect('AVG(r.rating) AS averageRating')
            ->addSelect('COUNT(r.id) AS reviewCount')
            ->join('p.category', 'c')
            ->leftJoin(Review::class, 'r', 'WITH', 'r.product = p')
            ->andWhere('p.id = :id')
            ->setParameter('id', $id)
            ->groupBy('p.id, c.id')
            ->getQuery()
            ->getOneOrNullResult();

        if ($row === null) {
            return null;
        }

        /** @var Product $product */$product = $row[0];$avg = $row['averageRating'] !== null ? (float) $row['averageRating'] : null;

        return $product->toArray($avg, (int)$row['reviewCount']);
    }

    /**
     * Produsele dintr-o categorie (folosit de CategoryController).
     *
     * @return Product[]
     */
    public function findByCategory(Category $category): array
    {
        return $this->createQueryBuilder('p')
            ->addSelect('c')
            ->join('p.category', 'c')
            ->andWhere('p.category = :category')
            ->setParameter('category', $category)
            ->orderBy('p.name', 'ASC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Cel mai bine cotat produs (dintre cele care au cel puțin o recenzie).
     *
     * @return array<string, mixed>|null
     */
    public function findTopRatedProduct(): ?array
    {
        $row =$this->createQueryBuilder('p')
            ->select(
                'p.id AS id',
                'p.name AS name',
                'p.price AS price',
                'c.name AS categoryName',
                'AVG(r.rating) AS averageRating',
                'COUNT(r.id) AS reviewCount'
            )
            ->join('p.category', 'c')
            ->join(Review::class, 'r', 'WITH', 'r.product = p')
            ->groupBy('p.id, p.name, p.price, c.name')
            ->orderBy('averageRating', 'DESC')
            ->addOrderBy('reviewCount', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();

        if ($row === null) {
            return null;
        }

        return [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'price' => $row['price'],
            'categoryName' => $row['categoryName'],
            'averageRating' => round((float) $row['averageRating'], 1), 'reviewCount' => (int)$row['reviewCount'],
        ];
    }
}