<?php

namespace App\Repository;

use App\Entity\Task;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * Repository pentru tabela "task".
 *
 * @extends ServiceEntityRepository<Task>
 */
class TaskRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Task::class);
    }

    /**
     * Sarcinile unui utilizator (din proiectele lui), cu filtre optionale:
     *   q         -> text cautat in titlu sau descriere
     *   status    -> todo / in_progress / done
     *   priority  -> low / medium / high
     *   projectId -> doar sarcinile unui proiect
     *   overdue   -> doar sarcinile intarziate
     *
     * Ordinea: intai cele nefinalizate, apoi dupa termen (cele fara termen la final).
     *
     * @return Task[]
     */
    public function findByFilters(User $owner, array $filters): array
    {
        $qb = $this->createQueryBuilder('t')
            ->addSelect('p')
            ->join('t.project', 'p')
            ->where('p.owner = :owner')
            ->setParameter('owner', $owner)
            // coloana ajutatoare pentru sortare (HIDDEN = nu apare in rezultat)
            ->addSelect("CASE WHEN t.status = 'done' THEN 1 ELSE 0 END AS HIDDEN isDone")
            ->addSelect('CASE WHEN t.dueDate IS NULL THEN 1 ELSE 0 END AS HIDDEN noDueDate')
            ->orderBy('isDone', 'ASC')
            ->addOrderBy('noDueDate', 'ASC')
            ->addOrderBy('t.dueDate', 'ASC')
            ->addOrderBy('t.id', 'DESC');

        // Parametrii (:q, :status...) sunt trimisi separat de SQL -> protectie la SQL injection
        if (!empty($filters['q'])) {
            $qb->andWhere('(LOWER(t.title) LIKE :q OR LOWER(t.description) LIKE :q)')
                ->setParameter('q', '%'.mb_strtolower($filters['q']).'%');
        }
        if (!empty($filters['status'])) {
            $qb->andWhere('t.status = :status')->setParameter('status', $filters['status']);
        }
        if (!empty($filters['priority'])) {
            $qb->andWhere('t.priority = :priority')->setParameter('priority', $filters['priority']);
        }
        if (!empty($filters['projectId'])) {
            $qb->andWhere('p.id = :projectId')->setParameter('projectId', (int) $filters['projectId']);
        }
        if (!empty($filters['overdue'])) {
            $qb->andWhere("t.status != 'done'")
                ->andWhere('t.dueDate < :today')
                ->setParameter('today', new \DateTimeImmutable('today'));
        }

        return $qb->getQuery()->getResult();
    }

    /**
     * O sarcina dupa id, doar daca apartine unui proiect al utilizatorului (altfel null).
     */
    public function findOneForUser(int $id, User $owner): ?Task
    {
        return $this->createQueryBuilder('t')
            ->join('t.project', 'p')
            ->where('t.id = :id')
            ->andWhere('p.owner = :owner')
            ->setParameter('id', $id)
            ->setParameter('owner', $owner)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Numarul de sarcini pentru fiecare status, calculat de baza de date (GROUP BY).
     * Rezultat: ['todo' => 3, 'in_progress' => 2, 'done' => 5]
     */
    public function countByStatus(User $owner): array
    {
        $rows = $this->createQueryBuilder('t')
            ->select('t.status AS status, COUNT(t.id) AS total')
            ->join('t.project', 'p')
            ->where('p.owner = :owner')
            ->setParameter('owner', $owner)
            ->groupBy('t.status')
            ->getQuery()
            ->getArrayResult();

        $result = array_fill_keys(Task::STATUSES, 0);
        foreach ($rows as $row) {
            $result[$row['status']] = (int) $row['total'];
        }

        return $result;
    }

    // Cate sarcini nefinalizate au termenul depasit
    public function countOverdue(User $owner): int
    {
        return (int) $this->createQueryBuilder('t')
            ->select('COUNT(t.id)')
            ->join('t.project', 'p')
            ->where('p.owner = :owner')
            ->setParameter('owner', $owner)
            ->andWhere("t.status != 'done'")
            ->andWhere('t.dueDate < :today')
            ->setParameter('today', new \DateTimeImmutable('today'))
            ->getQuery()
            ->getSingleScalarResult();
    }

    /**
     * Urmatoarele sarcini nefinalizate, ordonate dupa termen (pentru panoul principal).
     *
     * @return Task[]
     */
    public function findUpcoming(User $owner, int $limit = 5): array
    {
        return $this->createQueryBuilder('t')
            ->addSelect('p')
            ->join('t.project', 'p')
            ->where('p.owner = :owner')
            ->setParameter('owner', $owner)
            ->andWhere("t.status != 'done'")
            ->andWhere('t.dueDate IS NOT NULL')
            ->orderBy('t.dueDate', 'ASC')
            ->setMaxResults($limit)
            ->getQuery()
            ->getResult();
    }
}
