<?php

namespace App\Controller;

use App\Entity\Task;
use App\Repository\ProjectRepository;
use App\Repository\TaskRepository;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// Toate rutele din acest controller incep cu /api/tasks.
// Fiecare actiune lucreaza doar cu sarcinile din proiectele utilizatorului logat.
#[Route('/api/tasks')]
#[OA\Tag(name: 'Sarcini')]
class TaskController extends AbstractController
{
    public function __construct(private ProjectRepository $projectRepository)
    {
    }

    // GET /api/tasks?q=...&status=...&priority=...&projectId=...&overdue=1
    #[Route('', name: 'task_list', methods: ['GET'])]
    #[OA\Parameter(name: 'q', in: 'query', description: 'Text cautat in titlu sau descriere', schema: new OA\Schema(type: 'string'))]
    #[OA\Parameter(name: 'status', in: 'query', schema: new OA\Schema(type: 'string', enum: Task::STATUSES))]
    #[OA\Parameter(name: 'priority', in: 'query', schema: new OA\Schema(type: 'string', enum: Task::PRIORITIES))]
    #[OA\Parameter(name: 'projectId', in: 'query', schema: new OA\Schema(type: 'integer'))]
    #[OA\Parameter(name: 'overdue', in: 'query', description: '1 = doar sarcinile intarziate', schema: new OA\Schema(type: 'integer'))]
    #[OA\Response(response: 200, description: 'Lista sarcinilor (filtrata)')]
    public function list(Request $request, TaskRepository $taskRepository): JsonResponse
    {
        // $request->query = parametrii din URL (dupa semnul ?)
        $tasks = $taskRepository->findByFilters($request->attributes->get('user'), [
            'q' => trim((string) $request->query->get('q', '')),
            'status' => $request->query->get('status'),
            'priority' => $request->query->get('priority'),
            'projectId' => $request->query->get('projectId'),
            'overdue' => $request->query->getBoolean('overdue'),
        ]);

        return $this->json(array_map(fn (Task $task) => $task->toArray(), $tasks));
    }

    // GET /api/tasks/7 -> o singura sarcina
    #[Route('/{id}', name: 'task_show', methods: ['GET'], requirements: ['id' => '\d+'])]
    #[OA\Response(response: 200, description: 'Sarcina ceruta')]
    #[OA\Response(response: 404, description: 'Sarcina nu exista')]
    public function show(int $id, Request $request, TaskRepository $taskRepository): JsonResponse
    {
        $task = $taskRepository->findOneForUser($id, $request->attributes->get('user'));
        if ($task === null) {
            return $this->json(['error' => 'Sarcina nu exista.'], Response::HTTP_NOT_FOUND);
        }

        return $this->json($task->toArray());
    }

    // POST /api/tasks -> adauga o sarcina noua
    #[Route('', name: 'task_create', methods: ['POST'])]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/TaskInput'))]
    #[OA\Response(response: 201, description: 'Sarcina a fost creata')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    public function create(Request $request, EntityManagerInterface $entityManager): JsonResponse
    {
        $task = new Task();

        $error = $this->applyData($task, $request);
        if ($error !== null) {
            return $this->json(['error' => $error], Response::HTTP_BAD_REQUEST);
        }

        $entityManager->persist($task);
        $entityManager->flush();

        return $this->json($task->toArray(), Response::HTTP_CREATED);
    }

    // PUT /api/tasks/7 -> modifica toata sarcina (formularul de editare)
    #[Route('/{id}', name: 'task_update', methods: ['PUT'], requirements: ['id' => '\d+'])]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/TaskInput'))]
    #[OA\Response(response: 200, description: 'Sarcina a fost modificata')]
    #[OA\Response(response: 400, description: 'Date invalide')]
    #[OA\Response(response: 404, description: 'Sarcina nu exista')]
    public function update(int $id, Request $request, TaskRepository $taskRepository, EntityManagerInterface $entityManager): JsonResponse
    {
        $task = $taskRepository->findOneForUser($id, $request->attributes->get('user'));
        if ($task === null) {
            return $this->json(['error' => 'Sarcina nu exista.'], Response::HTTP_NOT_FOUND);
        }

        $error = $this->applyData($task, $request);
        if ($error !== null) {
            return $this->json(['error' => $error], Response::HTTP_BAD_REQUEST);
        }

        $entityManager->flush();

        return $this->json($task->toArray());
    }

    // PATCH /api/tasks/7/status -> schimba doar statusul (ex: "Marcheaza ca finalizata")
    #[Route('/{id}/status', name: 'task_status', methods: ['PATCH'], requirements: ['id' => '\d+'])]
    #[OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            required: ['status'],
            properties: [new OA\Property(property: 'status', type: 'string', enum: Task::STATUSES, example: 'done')]
        )
    )]
    #[OA\Response(response: 200, description: 'Statusul a fost schimbat')]
    #[OA\Response(response: 400, description: 'Status invalid')]
    #[OA\Response(response: 404, description: 'Sarcina nu exista')]
    public function changeStatus(int $id, Request $request, TaskRepository $taskRepository, EntityManagerInterface $entityManager): JsonResponse
    {
        $task = $taskRepository->findOneForUser($id, $request->attributes->get('user'));
        if ($task === null) {
            return $this->json(['error' => 'Sarcina nu exista.'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true) ?? [];
        $status = $data['status'] ?? '';
        if (!in_array($status, Task::STATUSES, true)) {
            return $this->json(['error' => 'Status invalid.'], Response::HTTP_BAD_REQUEST);
        }

        $task->setStatus($status);
        $entityManager->flush();

        return $this->json($task->toArray());
    }

    // DELETE /api/tasks/7 -> sterge o sarcina
    #[Route('/{id}', name: 'task_delete', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    #[OA\Response(response: 204, description: 'Sarcina a fost stearsa')]
    #[OA\Response(response: 404, description: 'Sarcina nu exista')]
    public function delete(int $id, Request $request, TaskRepository $taskRepository, EntityManagerInterface $entityManager): Response
    {
        $task = $taskRepository->findOneForUser($id, $request->attributes->get('user'));
        if ($task === null) {
            return $this->json(['error' => 'Sarcina nu exista.'], Response::HTTP_NOT_FOUND);
        }

        $entityManager->remove($task);
        $entityManager->flush();

        return new Response(null, Response::HTTP_NO_CONTENT);
    }

    // Citeste JSON-ul trimis de frontend, il valideaza si completeaza sarcina.
    // Intoarce un mesaj de eroare sau null daca datele sunt corecte.
    // Validam si aici (nu doar in formularul din browser), pentru ca API-ul
    // poate fi apelat si direct (Postman, Swagger), fara formular.
    private function applyData(Task $task, Request $request): ?string
    {
        $data = json_decode($request->getContent(), true) ?? [];

        $title = trim((string) ($data['title'] ?? ''));
        if ($title === '') {
            return 'Titlul sarcinii este obligatoriu.';
        }
        if (mb_strlen($title) > 150) {
            return 'Titlul poate avea cel mult 150 de caractere.';
        }

        $status = $data['status'] ?? Task::STATUS_TODO;
        if (!in_array($status, Task::STATUSES, true)) {
            return 'Status invalid.';
        }

        $priority = $data['priority'] ?? 'medium';
        if (!in_array($priority, Task::PRIORITIES, true)) {
            return 'Prioritate invalida.';
        }

        $dueDate = null;
        if (!empty($data['dueDate'])) {
            // "!" = ora se pune 00:00:00; data trebuie sa fie exact in formatul AAAA-LL-ZZ
            $dueDate = \DateTimeImmutable::createFromFormat('!Y-m-d', (string) $data['dueDate']);
            if ($dueDate === false || $dueDate->format('Y-m-d') !== $data['dueDate']) {
                return 'Termenul trebuie sa fie o data valida (AAAA-LL-ZZ).';
            }
        }

        // proiectul trebuie sa existe SI sa fie al utilizatorului logat
        $project = $this->projectRepository->findOneBy([
            'id' => (int) ($data['projectId'] ?? 0),
            'owner' => $request->attributes->get('user'),
        ]);
        if ($project === null) {
            return 'Proiectul ales nu exista.';
        }

        $task->setTitle($title);
        $task->setDescription(trim((string) ($data['description'] ?? '')) ?: null);
        $task->setStatus($status);
        $task->setPriority($priority);
        $task->setDueDate($dueDate);
        $task->setProject($project);

        return null;
    }
}
