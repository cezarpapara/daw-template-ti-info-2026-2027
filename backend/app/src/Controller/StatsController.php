<?php

namespace App\Controller;

use App\Entity\Project;
use App\Entity\Task;
use App\Repository\ProjectRepository;
use App\Repository\TaskRepository;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

// Statistici pentru panoul principal (Dashboard) din frontend
class StatsController extends AbstractController
{
    // GET /api/stats
    #[Route('/api/stats', name: 'stats', methods: ['GET'])]
    #[OA\Tag(name: 'Statistici')]
    #[OA\Response(response: 200, description: 'Totaluri, progres pe proiecte si urmatoarele termene')]
    public function stats(Request $request, TaskRepository $taskRepository, ProjectRepository $projectRepository): JsonResponse
    {
        // statisticile sunt calculate doar pentru utilizatorul logat
        $user = $request->attributes->get('user');
        $byStatus = $taskRepository->countByStatus($user);
        $total = array_sum($byStatus);

        return $this->json([
            'totalTasks' => $total,
            'byStatus' => $byStatus,
            'overdue' => $taskRepository->countOverdue($user),
            'completion' => $total > 0 ? (int) round($byStatus[Task::STATUS_DONE] * 100 / $total) : 0,
            'projects' => array_map(fn (Project $p) => $p->toArray(), $projectRepository->findAllWithTasks($user)),
            'upcoming' => array_map(fn (Task $t) => $t->toArray(), $taskRepository->findUpcoming($user, 5)),
        ]);
    }
}
