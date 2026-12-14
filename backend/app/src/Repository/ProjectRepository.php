<?php

namespace App\Repository;

use App\Entity\Project;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * Repository = clasa prin care citim date din tabela "project".
 *
 * @extends ServiceEntityRepository<Project>
 */
class ProjectRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Project::class);
    }

    /**
     * Proiectele unui utilizator, ordonate dupa nume, impreuna cu sarcinile lor
     * (LEFT JOIN -> si proiectele fara sarcini apar), intr-o singura interogare SQL.
     *
     * @return Project[]
     */
    public function findAllWithTasks(User $owner): array
    {
        return $this->createQueryBuilder('p')
            ->addSelect('t')
            ->leftJoin('p.tasks', 't')
            ->where('p.owner = :owner')
            ->setParameter('owner', $owner)
            ->orderBy('p.name', 'ASC')
            ->getQuery()
            ->getResult();
    }
}
